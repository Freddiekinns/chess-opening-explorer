import type { Video } from '../../../shared/src/types/video.js';
import type { SearchLinks, Study } from '../components/detail/StudiesGallery';
import { positionKey } from './boardLine';
import { fetchOpeningPage } from './openingPage';
import { hasStaticData, readStatic } from './staticData';
import { familyFile, resourceFile, shardOf } from './staticFiles';

export interface ShelfSource {
  source: 'position' | 'family' | 'none';
  family?: { id?: string; name: string } | null;
}

/** The videos and studies for one opening, as /api/openings/page has them. */
export interface Resources {
  videos: Video[];
  videoContext?: ShelfSource | null;
  courses?: ({ courses: Study[]; searchLinks?: SearchLinks | null } & ShelfSource) | null;
}

/** By position. A shelf is null when it is the family's, which has its own file. */
export interface PackedResources {
  family: string | null;
  videos: Video[] | null;
  courses: Study[] | null;
  searchLinks: SearchLinks | null;
}

export interface FamilyShelf {
  family: { id: string; name: string };
  videos: Video[];
  courses: Study[];
}

const cache = new Map<string, Resources>();
const inFlight = new Map<string, Promise<Resources>>();
const families = new Map<string, Promise<FamilyShelf>>();

function familyShelf(id: string): Promise<FamilyShelf> {
  let shelf = families.get(id);
  if (!shelf) {
    shelf = readStatic<FamilyShelf>(familyFile(id));
    shelf.catch(() => families.delete(id));
    families.set(id, shelf);
  }
  return shelf;
}

async function fromFiles(fen: string): Promise<Resources> {
  const key = positionKey(fen);
  const packed = (await readStatic<Record<string, PackedResources>>(resourceFile(shardOf(key))))[
    key
  ];
  if (!packed) throw new Error('No resources');
  const { videos, courses, searchLinks } = packed;
  const shelf = packed.family && (!videos || !courses) ? await familyShelf(packed.family) : null;
  const from = (own: unknown[] | null): ShelfSource =>
    !own && shelf
      ? { source: 'family', family: shelf.family }
      : { source: own?.length ? 'position' : 'none', family: null };
  return {
    videos: videos ?? shelf?.videos ?? [],
    videoContext: from(videos),
    courses: { courses: courses ?? shelf?.courses ?? [], searchLinks, ...from(courses) },
  };
}

async function fromApi(fen: string): Promise<Resources> {
  const body = await (await fetchOpeningPage(fen)).json();
  if (!body?.success || !Array.isArray(body.data?.videos)) throw new Error('No page');
  return body.data;
}

export const resourcesIfLoaded = (fen: string): Resources | undefined => cache.get(fen);

/** Asked for once per opening; a failure is forgotten, so Try again asks again. */
export function fetchResources(fen: string): Promise<Resources> {
  const known = cache.get(fen);
  if (known) return Promise.resolve(known);
  let request = inFlight.get(fen);
  if (!request) {
    request = (hasStaticData ? fromFiles(fen).catch(() => fromApi(fen)) : fromApi(fen))
      .then((resources) => {
        cache.set(fen, resources);
        return resources;
      })
      .finally(() => inFlight.delete(fen));
    inFlight.set(fen, request);
  }
  return request;
}
