import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Plugin } from 'vite';
import { BROWSE_PAGE_SIZE } from '../src/lib/browsePage';
import type { BoardPosition } from '../src/lib/boardPosition';
import type { FamilyShelf, PackedResources } from '../src/lib/boardResources';
import {
  BOOK_FILE,
  BROWSE_DEPTH,
  SEARCH_SLICE,
  browseFile,
  familyFile,
  hashKey,
  packPosition,
  positionFile,
  resourceFile,
  searchFile,
  shardOf,
  type BrowseView,
  type PackedPosition,
} from '../src/lib/staticFiles';
import { homeBoardOn } from './homeBoard';

const STATIC_DATA = 'virtual:static-data';

type Files = Map<string, string | Buffer>;

/* eslint-disable @typescript-eslint/no-explicit-any -- the services are plain JavaScript */
const services = '../../api/src/services';

/** Each answer comes from the service behind the route it stands in for. */
function discoverFiles(require: NodeJS.Require, files: Files) {
  const BrowseService = require(`${services}/browse-service.js`);
  const { BANDS } = require(`${services}/band-stats-service.js`);
  const browse = new BrowseService();
  const { styles, sorts } = browse.getConfig();
  const all = { style: null, family: null, band: null, sort: 'popular', page: 1 };
  const add = (view: BrowseView) => {
    const answer = { success: true, ...browse.browse({ ...view, pageSize: BROWSE_PAGE_SIZE }) };
    files.set(browseFile(view)!, JSON.stringify(answer));
  };
  for (const band of [null, ...BANDS] as (string | null)[]) {
    for (const { value: sort } of sorts) {
      add({ ...all, band, sort });
      for (const { value: style } of styles) add({ ...all, style, band, sort });
      for (const family of browse.familyIds()) add({ ...all, family, band, sort });
    }
  }
  for (let page = 2; page <= BROWSE_DEPTH; page++) add({ ...all, page });
}

function searchFiles(require: NodeJS.Require, files: Files, ecoService: any) {
  const { searchIndexSlice } = require(`${services}/search-index-service.js`);
  const { BANDS } = require(`${services}/band-stats-service.js`);
  for (const band of [null, ...BANDS] as (string | null)[]) {
    const { rows } = searchIndexSlice(ecoService, { band, limit: SEARCH_SLICE });
    files.set(searchFile(band), JSON.stringify({ success: true, data: rows }));
  }
}

async function boardFiles(require: NodeJS.Require, files: Files, ecoService: any) {
  const PositionService = require(`${services}/position-service.js`);
  const VideoAccessService = require(`${services}/video-access-service.js`);
  const CourseService = require(`${services}/course-service.js`);
  const { FamilyResourceService } = require(`${services}/family-resource-service.js`);
  const { positionResources } = require(`${services}/position-resources.js`);

  const positionService = new PositionService(ecoService);
  const videoAccessService = new VideoAccessService();
  videoAccessService._index(); // All of it: one block at a time is for one page.
  const courseService = new CourseService();
  const { getVideosWithFallback, getCourses } = positionResources({
    videoAccessService,
    courseService,
    familyResourceService: new FamilyResourceService({
      ecoService,
      videoAccessService,
      courseService,
    }),
  });

  const positions = new Map<number, Record<string, PackedPosition>>();
  const resources = new Map<number, Record<string, PackedResources>>();
  const families = new Map<string, FamilyShelf>();
  const put = <T>(shards: Map<number, Record<string, T>>, key: string, value: T) => {
    const shard = shards.get(shardOf(key)) ?? {};
    shard[key] = value;
    shards.set(shardOf(key), shard);
  };

  const keys: string[] = [...positionService.pageIndex().keys()];
  for (const key of keys) {
    const position: BoardPosition = positionService.lookup(key);
    put(positions, key, packPosition(position));

    const { fen, name } = position.opening!;
    const [videos, courses] = [await getVideosWithFallback(fen, name), await getCourses(fen, name)];
    const family = videos.family ?? courses.family;
    if (family) {
      const shelf = families.get(family.id) ?? { family, videos: [], courses: [] };
      if (videos.source === 'family') shelf.videos = videos.videos;
      if (courses.source === 'family') shelf.courses = courses.courses;
      families.set(family.id, shelf);
    }
    put(resources, key, {
      family: family?.id ?? null,
      videos: videos.source === 'family' ? null : videos.videos,
      courses: courses.source === 'family' ? null : courses.courses,
      searchLinks: courses.searchLinks,
    });
  }

  positions.forEach((shard, id) => files.set(positionFile(id), JSON.stringify(shard)));
  resources.forEach((shard, id) => files.set(resourceFile(id), JSON.stringify(shard)));
  families.forEach((shelf, id) => files.set(familyFile(id), JSON.stringify(shelf)));
  files.set(BOOK_FILE, Buffer.from(Uint32Array.from(keys, hashKey).buffer));
}

/** The services log every read of their caches, which here is 100,000 lines. */
async function quietly<T>(work: () => Promise<T>): Promise<T> {
  const { log, warn } = console;
  console.log = console.warn = () => {};
  try {
    return await work();
  } finally {
    Object.assign(console, { log, warn });
  }
}

/** Every file, by name. `board` is most of them, and of the time (~30 s). */
export function readStaticData({ board }: { board: boolean }): Promise<Files> {
  return quietly(async () => {
    const require = createRequire(import.meta.url);
    const ECOService = require(`${services}/eco-service.js`);
    const ecoService = new ECOService();
    const files: Files = new Map();
    discoverFiles(require, files);
    searchFiles(require, files, ecoService);
    if (board) await boardFiles(require, files, ecoService);
    return files;
  });
}

let base: string | null = null;
/** Where this build's files go, once they are made. */
export const staticBase = () => base;

/**
 * What the API would answer, worked out at build time and served from the CDN
 * (lib/staticData.ts): Discover's filters, the slice a browser searches and,
 * where the home page is the board, everything the board shows. Written straight
 * to the output, since Vite would name each of 5,000 files in the build's log.
 */
export function staticData(): Plugin {
  let building = false;
  let outDir = '';
  let files: Files = new Map();

  return {
    name: 'static-data',
    configResolved(config) {
      building = config.command === 'build';
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async buildStart() {
      if (!building) return;
      files = await readStaticData({ board: homeBoardOn() });
      const hash = createHash('sha256');
      files.forEach((content, name) => hash.update(name).update(content));
      // Under assets/, whose files the CDN and browsers keep for good.
      base = `assets/data-${hash.digest('hex').slice(0, 8)}`;
    },
    resolveId(id) {
      if (id === STATIC_DATA) return `\0${STATIC_DATA}`;
    },
    load(id) {
      if (id === `\0${STATIC_DATA}`) return `export default ${JSON.stringify(base && `/${base}`)};`;
    },
    writeBundle() {
      const made = new Set<string>();
      files.forEach((content, name) => {
        const file = path.join(outDir, base!, name);
        const dir = path.dirname(file);
        if (!made.has(dir)) mkdirSync(dir, { recursive: true });
        made.add(dir);
        writeFileSync(file, content);
      });
    },
  };
}
