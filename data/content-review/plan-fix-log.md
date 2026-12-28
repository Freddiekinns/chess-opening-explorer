# Plan fixes and page copy review: overnight log

Branch `overnight/233-plan-references`. Phase 1 (#233) fixes pages whose plan
references fail `plan-check.js`, viewed pages first, then by ECO code. Phase 2
(#208) reviews every other due page in the ledger. Every changed field passed an
independent reviewer before commit; notes per page are in
`data/content-review/batches/overnight-*.json`.

## Totals

- Failing references: 4,164 at the start of this job (2026-11-09 01:10 UTC run); 4,151 at the 02:10 UTC refresh; 4,108 on 3,215 pages at the 02:33 refresh (after batch 5); 4,035 on 3,155 pages at the 02:55 refresh (after batch 10); 3,976 on 3,105 pages at the 07:15 refresh (after batch 16); 3,928 on 3,065 pages at the 07:40 refresh (after batch 20); 3,834 on 2,985 pages at the 08:10 refresh (after batch 28); 3,750 on 2,915 pages at the 08:38 refresh (after batch 35); 3,684 on 2,860 pages at the 12:10 refresh (after batch 40); 3,628 on 2,816 pages at the 12:38 refresh (after batch 46); about 3,490 after batch 55; 3,496 on 2,717 pages at the 2026-11-15 19:12 refresh, after merging the feat/228 parser change that reads a hyphenated route whole (batch files from 2026-11-15 are numbered from 1); 3,445 on 2,678 pages at the 19:33 refresh (after batch 2026-11-15-4); 3,393 on 2,638 pages at the 19:46 refresh (after batch 2026-11-15-8); 3,349 on 2,598 pages at the 20:04 refresh (after batch 2026-11-15-12); 3,300 on 2,558 pages at the 20:24 refresh (after batch 2026-11-15-16); 3,265 on 2,528 pages at the 20:39 refresh (after batch 2026-11-15-19); 3,203 on 2,488 pages at the 21:00 refresh (after batch 2026-11-15-23); 3,149 on 2,449 pages at the 2026-11-16 00:10 refresh (batch files from 2026-11-16 are numbered from 1); 3,061 on 2,373 pages at the 2026-11-16 00:38 refresh (after batch 2026-11-16-8); 2,965 on 2,301 pages at the 00:59 refresh (after batch 2026-11-16-15); 2,869 on 2,227 pages at the 01:19 refresh (after batch 2026-11-16-23); 2,834 on 2,199 pages at the 02:10 refresh (after batch 2026-11-16-27); 2,818 on 2,187 pages at the 2026-11-16 05:10 refresh; 2,721 on 2,108 pages at the 05:35 refresh (after batch 2026-11-16-36; the refresh commit subject misstates it as 2,729 on 2,115); 2,661 on 2,058 pages at the 05:51 refresh (after batch 2026-11-16-41); 2,579 on 1,989 pages at the 06:14 refresh (after batch 2026-11-16-48); 2,493 on 1,921 pages at the 2026-11-16 10:10 refresh (after batch 2026-11-16-55); 2,405 on 1,852 pages at the 10:40 refresh (after batch 2026-11-16-62); 2,333 on 1,794 pages at the 2026-11-16 11:10 refresh (after batch 2026-11-16-68); 2,221 on 1,707 pages at the 2026-11-16 11:55 refresh (after batch 2026-11-16-76); 2,221 on 1,707 pages at the 2026-11-22 19:15 refresh (start of a new run; batch files from 2026-11-22 are numbered from 1); 2,192 on 1,680 pages at the 2026-11-22 19:35 refresh (after batch 2026-11-22-3); 2,157 on 1,651 pages at the 2026-11-22 19:47 refresh (after batch 2026-11-22-6); 2,104 on 1,613 pages at the 2026-11-22 20:12 refresh (start of a new run, after batch 2026-11-22-10); 2,025 on 1,554 pages at the 2026-11-22 20:40 refresh (after batch 2026-11-22-16); 1,975 on 1,515 pages at the 2026-11-22 21:15 refresh (start of a new run); 1,888 on 1,446 pages at the 2026-11-22 21:55 refresh (after batch 2026-11-22-27); 1,848 on 1,416 pages at the 2026-11-22 22:15 refresh (start of a new run); 1,791 on 1,376 pages at the 2026-11-22 23:10 refresh (start of a new run); 1,722 on 1,326 pages at the 2026-11-23 03:10 refresh (start of a new run; batch files from 2026-11-23 are numbered from 1); 1,651 on 1,277 pages at the 2026-11-23 03:41 refresh (after batch 2026-11-23-5); 1,638 on 1,267 pages at the 2026-11-23 04:08 refresh (start of a new run); 1,576 on 1,227 pages at the 2026-11-23 04:30 refresh (after batch 2026-11-23-10); 1,497 on 1,169 pages at the 2026-11-23 05:07 refresh (start of a new run); 1,400 on 1,099 pages at the 2026-11-23 05:45 refresh (after batch 2026-11-23-23); 1,386 on 1,089 pages at the 2026-11-23 08:10 refresh (start of a new run); 1,328 on 1,040 pages at the 2026-11-23 08:41 refresh (after batch 2026-11-23-29); 1,265 on 990 pages at the 2026-11-23 09:10 refresh (start of a new run); 1,212 on 950 pages at the 2026-11-23 09:55 refresh (after batch 2026-11-23-38); 1,136 (1,107 after skips) on 865 pages at the 2026-11-23 13:10 refresh (start of a new run); 1,103 (1,074 after skips) on 864 pages at the 2026-11-29 19:10 refresh (start of a new run; batch files from 2026-11-29 are numbered from 1); 1,050 (1,020 after skips) on 825 pages at the 2026-11-29 19:31 refresh (after batch 2026-11-29-4); 1,000 (969 after skips) on 786 pages at the 2026-11-29 19:48 refresh (after batch 2026-11-29-8); 968 (937 after skips) on 766 pages at the 2026-11-29 20:13 refresh (start of a new run); 907 (876 after skips) on 716 pages at the 2026-11-29 20:27 refresh (after batch 2026-11-29-15); 852 (820 after skips) on 667 pages at the 2026-11-30 00:10 refresh (start of a new run; batch files from 2026-11-30 are numbered from 1); 802 (769 after skips) on 628 pages at the 2026-11-30 00:45 refresh (after batch 2026-11-30-4); 725 (691 after skips) on 569 pages at the 2026-11-30 01:00 refresh (after batch 2026-11-30-10); 725 (692 after skips) on 569 pages (540 after skips) at the 2026-11-30 01:10 refresh (start of a new run); 679 (642 after skips) on 531 pages (500 after skips) at the 2026-11-30 01:29 refresh (after batch 2026-11-30-14); 598 (561 after skips) on 471 pages (440 after skips) at the 2026-11-30 02:10 refresh (start of a new run); 545 (508 after skips) on 431 pages (400 after skips) at the 2026-11-30 02:45 refresh (after batch 2026-11-30-24); 529 (492 after skips) on 421 pages (390 after skips) at the 2026-11-30 05:10 refresh (start of a new run); 471 (434 after skips) on 372 pages (341 after skips) at the 2026-11-30 05:31 refresh (after batch 2026-11-30-30); 400 (363 after skips) on 323 pages (292 after skips) at the 2026-11-30 06:10 refresh (start of a new run); 356 (318 after skips) on 284 pages (252 after skips) at the 2026-11-30 06:29 refresh (after batch 2026-11-30-39); 278 (239 after skips) on 225 pages (192 after skips) at the 2026-11-30 07:10 refresh (start of a new run); 209 (170 after skips) on 177 pages (144 after skips) at the 2026-11-30 10:10 refresh (start of a new run); 152 (113 after skips) on 127 pages (94 after skips) at the 2026-11-30 10:30 refresh (after batch 2026-11-30-55); 91 (51 after skips) on 78 pages (44 after skips) at the 2026-11-30 11:10 refresh (start of a new run); 40 (0 after skips) on 34 pages (0 after skips) at the 2026-11-30 11:40 refresh (after batch 2026-11-30-65); 53 (14 after skips) on 44 pages (11 after skips) at the 2026-12-06 19:15 refresh (start of a new run, after merging `main`; batch files from 2026-12-06 are numbered from 1); 46 (3 after skips) on 39 pages (3 after skips) at the 2026-12-06 19:16 refresh (after batch 2026-12-06-2; the 3 were introduced by batch 2026-12-06-1 and reworded in batch 2026-12-06-3); 43 (0 after skips) on 36 pages (0 after skips) at the 2026-12-06 19:21 refresh (after batch 2026-12-06-3); 43 (0 after skips, once 2 skip entries whose plan text had changed only in spelling were refreshed) on 36 pages at the 2026-12-06 20:10 refresh (start of a new run); 52 (9 after skips) on 43 pages (7 after skips) at the 2026-12-06 21:10 refresh (start of a new run; the 9 come from plan text rewritten in batches 2026-12-06-11 to -20); 43 (0 after skips) on 36 pages at the 2026-12-06 21:40 refresh (after batch 2026-12-06-22); 43 (0 after skips) on 36 pages at the 2026-12-06 22:10 refresh (start of a new run); 52 (9 after skips) on 40 pages (4 after skips) at the 2026-12-07 00:10 refresh (start of a new run; the 9 come from plan text rewritten in batches 2026-12-06-23 to -33; batch files from 2026-12-07 are numbered from 1); 43 (0 after skips) on 36 pages at the 2026-12-07 01:10 refresh (start of a new run); 55 (12 after skips) on 42 pages (6 after skips) at the 2026-12-07 01:26 refresh (after batch 2026-12-07-15; a check of every page rewritten in batches 2026-12-07-11 to -16 found 19 on 9 pages, all reworded in batch 2026-12-07-17); 43 (0 after skips) on 36 pages at the 2026-12-07 02:10 refresh (start of a new run); 43 (0 after skips) on 36 pages at the 2026-12-07 03:10 refresh (start of a new run); 51 (8 after skips) on 42 pages (6 after skips) at the 2026-12-07 05:10 refresh (start of a new run; the 8 come from plan text rewritten in batches 2026-12-07-31 and -32); 48 (5 after skips) on 40 pages (4 after skips) at the 2026-12-07 06:06 refresh (start of a new run; the 5 come from plan text rewritten in batches 2026-12-07-35 to -42); 43 (0 after skips) on 36 pages at the 2026-12-07 07:10 refresh (start of a new run); 43 (0 after skips) on 36 pages at the 2026-12-07 07:50 refresh (after batch 2026-12-07-58); 43 (0 after skips) on 36 pages at the 2026-12-07 10:10 refresh (start of a new run); 43 (0 after skips) on 36 pages at the 2026-12-07 11:10 refresh (start of a new run); 43 (0 after skips) on 36 pages at the 2026-12-09 11:00 refresh (start of a run the owner asked for outside the window; batch files from 2026-12-09 are numbered from 1); 52 (9 after skips) on 44 pages (8 after skips) at the 2026-12-09 17:05 refresh (start of a second run the owner asked for outside the window; the 9 come from plan text rewritten in batches 2026-12-09-1 to -10); 45 (2 after skips) on 37 pages (1 after skips) at the 2026-12-09 17:35 refresh (start of a third run the owner asked for outside the window); 43 (0 after skips) on 36 pages at the 2026-12-09 23:05 refresh (start of a fourth run the owner asked for outside the window; batch files continue from 2026-12-09-31); 43 (0 after skips) on 36 pages at the 2026-12-10 05:05 refresh (start of a fifth run the owner asked for outside the window; batch files from 2026-12-10 are numbered from 1); 43 (0 after skips) on 36 pages at the 2026-12-10 17:35 refresh (start of a sixth run the owner asked for outside the window; batch files continue from 2026-12-10-11); 55 (12 after skips) on 44 pages at the 2026-12-10 17:58 refresh (after batch 2026-12-10-14; the 12 come from plan text rewritten in batches 2026-12-10-11 to -14, all reworded in batch 2026-12-10-16); 43 (0 after skips) on 36 pages at the 2026-12-10 18:02 refresh (after batch 2026-12-10-16); 43 (0 after skips) on 36 pages at the 2026-12-10 18:40 refresh (start of a seventh run the owner asked for outside the window; batch files continue from 2026-12-10-21); 52 (9 after skips) on 43 pages at the 2026-12-10 18:58 refresh (after batch 2026-12-10-22; the 9 come from plan text rewritten in batches 2026-12-10-21 and -22, plus 1 found by a re-parse of batch -23, all reworded in batch 2026-12-10-25); 43 (0 after skips) on 36 pages at the 2026-12-10 21:30 refresh (start of an eighth run the owner asked for outside the window; batch files continue from 2026-12-10-31); 43 (0 after skips) on 36 pages at the 2026-12-11 09:35 refresh (start of a ninth run the owner asked for outside the window; batch files from 2026-12-11 are numbered from 1); 43 (0 after skips) on 36 pages at the 2026-12-11 13:10 refresh (start of a tenth run the owner asked for outside the window; batch files continue from 2026-12-11-11); 68 (25 after skips) on 56 pages (20 after skips) at the 2026-12-11 14:25 refresh (after batch 2026-12-11-19; the 25 come from plan text rewritten in batches 2026-12-11-11 to -19, all reworded in batch 2026-12-11-20); 43 (0 after skips) on 36 pages at the 2026-12-13 19:15 refresh (start of a new run); 43 (0 after skips) on 36 pages at the 2026-12-13 20:12 refresh (start of a new run; batch files continue from 2026-12-13-11); 43 (0 after skips) on 36 pages at the 2026-12-13 21:12 refresh (start of a new run; batch files continue from 2026-12-13-21); 43 (0 after skips) on 36 pages at the 2026-12-14 00:10 refresh (start of a new run; batch files from 2026-12-14 are numbered from 1); 62 (19 after skips) on 47 pages (11 after skips) at the 2026-12-14 00:25 refresh (after batch 2026-12-14-10; the 19 come from plan text rewritten in batches 2026-12-14-1 to -10 and are left to the next run's Phase 1, since this run reached the 10-batch cap); 62 (19 after skips) on 47 pages (11 after skips) at the 2026-12-14 01:10 refresh (start of a new run; batch files continue from 2026-12-14-11); 43 (0 after skips) after batch 2026-12-14-11 (all 11 pages re-parse with no invalid reference); 43 (0 after skips) on 36 pages at the 2026-12-14 02:10 refresh (start of a new run; batch files continue from 2026-12-14-21); 43 (0 after skips) on 36 pages at the 2026-12-14 05:10 refresh (start of a new run; batch files continue from 2026-12-14-31); 43 (0 after skips) on 36 pages at the 2026-12-14 06:10 refresh (start of a new run; batch files continue from 2026-12-14-41); 43 (0 after skips) on 36 pages at the 2026-12-14 07:10 refresh (start of a new run; batch files continue from 2026-12-14-51); 43 (0 after skips) on 36 pages at the 2026-12-14 10:10 refresh (start of a new run; batch files continue from 2026-12-14-55); 43 (0 after skips) on 36 pages at the 2026-12-14 10:40 refresh (after batch 2026-12-14-64); 43 (0 after skips) on 36 pages at the 2026-12-14 11:10 refresh (start of a new run; batch files continue from 2026-12-14-65); 43 (0 after skips) on 36 pages at the 2026-12-14 12:10 refresh (start of a new run; batch files continue from 2026-12-14-75); 53 (10 after skips) on 43 pages (7 after skips) at the 2026-12-14 12:15 refresh (after batch 2026-12-14-77; the 10 come from plan text rewritten in batches 75 to 77, all reworded in batch 2026-12-14-78, after which every page edited in the run re-parses with no invalid reference); 43 (0 after skips) on 36 pages at the 2026-12-20 19:15 refresh (start of a new run; batch files from 2026-12-20 are numbered from 1); 49 (6 after skips) on 41 pages at the 2026-12-20 19:18 refresh (after batch 2026-12-20-2; all 6 reworded in batch 2026-12-20-3); 43 (0 after skips) after batch 2026-12-20-3; 43 (0 after skips) on 36 pages at the 2026-12-20 19:38 refresh (after batch 2026-12-20-7); 43 (0 after skips) on 36 pages at the 2026-12-20 20:12 refresh (start of a new run; batch files continue from 2026-12-20-11); 43 (0 after skips) on 36 pages at the 2026-12-20 21:10 refresh (start of a new run; batch files continue from 2026-12-20-21); 68 (25 after skips) on 51 pages (15 after skips) at the 2026-12-20 21:33 refresh (after batch 2026-12-20-26; the 25 come from plan text rewritten in batches 21 to 26, plus 1 found in batch 27 before commit, all reworded in batch 2026-12-20-28); 43 (0 after skips) on 36 pages at the 2026-12-20 22:15 refresh (start of a new run; batch files continue from 2026-12-20-31); 43 (0 after skips) on 36 pages at the 2026-12-20 23:15 refresh (start of a new run; batch files continue from 2026-12-20-41); 43 (0 after skips) on 36 pages at the 2026-12-21 03:15 refresh (start of a new run; batch files from 2026-12-21 are numbered from 1); 43 (0 after skips) on 36 pages at the 2026-12-21 04:15 refresh (start of a new run; batch files continue from 2026-12-21-11); 43 (0 after skips) on 36 pages at the 2026-12-21 05:15 refresh (start of a new run; batch files continue from 2026-12-21-21); 59 (16 after skips) on 46 pages at the 2026-12-21 08:15 refresh (start of the 08:08 run); 43 (0 after skips) on 36 pages at the 2026-12-21 08:40 refresh, after batch 2026-12-21-26; 44 (1 after skips) on 37 pages at the 2026-12-21 08:55 refresh (start of the 08:51 run; the 1 is an E33 plan rewritten in batch 2026-12-21-33); 43 (0 after skips) after batch 2026-12-21-36 (every page edited in batches 35 and 36 re-parses with no invalid reference). 43 on 36 pages, all skipped, at the 2026-12-22 15:59 and 16:31 refreshes (before batch 1 and after batch 10). 43 on 36 pages, all skipped, at the 2026-12-22 16:39 and 16:55 refreshes (before batch 11 and after batch 20). 43 on 36 pages, all skipped, at the start of the 2026-12-22 19:35 run (before batch 31); 70 (27 after skips) on 52 pages part-way through it, because new wording in batches 31 to 40 named moves the parser cannot place; 43 (0 after skips) on 36 pages again after those 20 plans were reworded. 43 (0 after skips) on 36 pages at the start of the 2026-12-22 20:10 run (before batch 41) and after batch 50; 25 references in newly written plans were reworded in between. 43 (0 after skips) on 36 pages at the start of the 2026-12-22 22:05 run (before batch 51) and after batch 60. 43 (0 after skips) on 36 pages at the start of the 2026-12-22 22:24 run (before batch 61) and after batch 70. 43 on 36 pages, all skips, at the 2026-12-22 23:28 refresh (after batch 2026-12-22-80). 43 (0 after skips) on 36 pages at the start of the 2026-12-23 00:08 run and after batch 2026-12-23-10; about 25 references in newly written plans were reworded before commit. 43 (0 after skips) on 36 pages at the start of the 2026-12-23 01:08 run and after batch 2026-12-23-20; about 45 references in newly written plans were reworded before commit. 43 (0 after skips) on 36 pages at the start of the 2026-12-23 04:08 run and after batch 2026-12-23-30; about 12 references in newly written plans were reworded before commit.; 43 (0 after skips) on 36 pages at the start and near the end of the 2026-12-23 08:29 run (before batch 39, whose changed plans were checked one by one with the same parser); 43 (0 after skips) on 36 pages at the start of the 2026-12-24 00:09 run and after batch 2026-12-24-8 (the changed plans of batches 9 and 10 were checked one by one with the same parser); 43 (0 after skips) on 36 pages at the start of the 2026-12-24 02:04 run and after the final text of batch 2026-12-24-30 except batches 21 and 23, whose changed plans were checked one by one with the same parser; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 06:05 run and on the final text of batch 2026-12-24-50; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 07:05 run and on the final text of batch 2026-12-24-60; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 08:05 run and on the final text of batch 2026-12-24-70; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 11:05 run and on the final text of batch 2026-12-24-100; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 12:05 run and on the final text of batch 2026-12-24-110; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 15:04 run and on the final text of batch 2026-12-24-121; 43 (0 after skips) on 36 pages at the start of the 2026-12-24 16:05 run and on the final text of batch 2026-12-24-131; 43 (0 after skips) on 36 pages at the start of the 2026-12-27 19:05 run and on the final text of batch 2026-12-27-10; 43 (0 after skips) on 36 pages at the start of the 2026-12-28 00:06 run and on the final text of batch 2026-12-28-10; 43 (0 after skips) on 36 pages at the start of the 2026-12-28 07:08 run and on the final text of batch 2026-12-28-52; 43 (0 after skips) on 36 pages at the start of the 2026-12-28 10:08 run and on the final text of batch 2026-12-28-72
- Phase 1 pages left: 0, skips excluded. **Phase 1 was completed again at commit `fcf487cd6` (batch 2026-12-21-36)**: the 1 reference the 08:55 refresh found (E33 Zurich, from batch 33), plus 1 introduced by batch 35 (B12), were reworded. Before that: **Phase 1 was completed again in batch 2026-12-21-26**: 16 references on 10 pages, reopened by Phase 2 rewrites in batches 2026-12-21-21 to -24, were reworded (the 08:40 refresh found none left after skips). Before that: **Phase 1 was completed again in batch 2026-12-20-28**: 26 references on 16 pages, reopened by Phase 2 rewrites in batches 2026-12-20-21 to -27, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again in batch 2026-12-20-3**: 6 references on 5 pages, reopened by Phase 2 rewrites in batches 2026-12-20-1 and -2, plus 2 from batch 3 itself, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again in batch 2026-12-14-78**: 10 references on 7 pages, reopened by Phase 2 rewrites in batches 2026-12-14-75 to -77, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again in batch 2026-12-14-11**: 19 references on 11 pages, reopened by Phase 2 rewrites in batches 2026-12-14-1 to -10, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again in batch 2026-12-11-20**: 25 references on 20 pages, reopened by Phase 2 rewrites in batches 2026-12-11-11 to -19, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again in batch 2026-12-10-25**: 10 references on 8 pages, reopened by Phase 2 rewrites in batches 2026-12-10-21 to -23, were reworded (each re-parsed with no invalid reference; a re-parse of all 40 pages edited this run found none). Before that: **Phase 1 was completed again in batch 2026-12-10-16**: 12 references on 7 pages, reopened by Phase 2 rewrites in batches 2026-12-10-11 to -14, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again at commit `2463c0875` (batch 2026-12-09-26)**: 1 reference introduced by batch 2026-12-09-25 was reworded and re-parsed clean. Before that: **Phase 1 was completed again at commit `69988f4ee` (batch 2026-12-09-22)**: 3 references on 3 pages (one left from batch 2026-12-09-20, two introduced by batch 2026-12-09-21) were reworded and re-parsed with no invalid reference. Before that: **Phase 1 was completed again in batch 2026-12-09-12**: 9 references on 8 pages, reopened by Phase 2 rewrites in batches 2026-12-09-1 to -10, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again in batch 2026-12-07-43**: 5 references on 4 pages, reopened by Phase 2 rewrites, were reworded (each re-parsed with no invalid reference). Before that: **Phase 1 was completed again at commit `402e1890a` (batch 2026-12-07-34)**: 8 references on 6 pages, reopened by Phase 2 rewrites in batches 2026-12-07-31 and -32, were reworded (each rewrite re-parsed with no invalid reference). Before that: **Phase 1 was completed again at commit `e413d1c81` (batch 2026-12-07-17)**: 19 references on 9 pages, reopened by Phase 2 rewrites in batches 2026-12-07-11 to -16, were reworded. Before that: **Phase 1 was completed again in batch 2026-12-07-1**: 9 references on 4 pages, reopened by Phase 2 rewrites in batches 2026-12-06-23 to -33, were reworded. Before that: **Phase 1 was completed again at commit `64e25f6da` (batch 2026-12-06-22)**: 9 references on 7 pages, reopened by Phase 2 rewrites in batches 2026-12-06-11 to -20, were reworded. Before that: **Phase 1 was completed again at commit `45a324105` (batch 2026-12-06-3)**: 14 references reopened by text merged from `main` since 2026-11-30 were fixed or skipped in batches 2026-12-06-2 and -3. Earlier: **Phase 1 was completed at commit `aa5530854` (batch 2026-11-30-65)**: the 40 references still failing are all listed in `plan-fix-skips.json` with a reason. The references PR can merge up to that commit.
- Pages reviewed by this job: 11,429 (including fifty-one follow-ups to earlier batches)
- Phase: 2 (from batch 2026-11-30-66; Phase 1 reopened for batches 2026-12-06-22 and 2026-12-07-1; the 2026-12-06 19:06, 20:06 and 21:06 runs and the 2026-12-07 00:03 run each stopped after 10 batches at the cap; Phase 1 reopened for batch 2026-12-07-17; the 2026-12-07 01:04 run also stopped after 10 batches at the cap; the 2026-12-07 02:04 run did batches 2026-12-07-21 to -30 and stopped at the 10-batch cap; the 2026-12-07 03:04 run did batches 2026-12-07-31 and -32 and was cut off; the 2026-12-07 05:04 run did batches 2026-12-07-33 to -42 (Phase 1 reopened for batch 2026-12-07-34) and stopped at the 10-batch cap; the 2026-12-07 06:03 run did batches 2026-12-07-43 to -52 (Phase 1 reopened for batch 2026-12-07-43) and stopped at the 10-batch cap; the 2026-12-07 07:03 run did batches 2026-12-07-53 to -61 and was cut off; the 2026-12-07 10:03 run did batches 2026-12-07-62 to -70 and stopped at the 10-batch cap; the 2026-12-07 11:04 run did batches 2026-12-07-71 to -74 and was cut off; the 2026-12-09 10:57 run, started outside the window at the owner's request, did batches 2026-12-09-1 to -10 and stopped at the 10-batch cap; the 2026-12-09 16:59 run, also at the owner's request, did batches 2026-12-09-11 to -20 (Phase 1 reopened for batch 2026-12-09-12) and stopped at the 10-batch cap; the 2026-12-06 22:06 run was cut off after 3; the 2026-12-09 17:30 run, also at the owner's request, did batches 2026-12-09-21 to -30 (Phase 1 reopened for batches 2026-12-09-22 and -26) and stopped at the 10-batch cap; Phase 1 reopened for batch 2026-12-09-22; Phase 1 reopened for batch 2026-12-09-26); the 2026-12-09 23:03 run, also at the owner's request, did batches 2026-12-09-31 to -40 (all Phase 2, no reference reopened) and stopped at the 10-batch cap; the 2026-12-10 04:59 run, also at the owner's request, did batches 2026-12-10-1 to -10 (all Phase 2, no reference reopened) and stopped at the 10-batch cap; the 2026-12-10 17:33 run, also at the owner's request, did batches 2026-12-10-11 to -20 (Phase 1 reopened for batch 2026-12-10-16) and stopped at the 10-batch cap; the 2026-12-10 18:31 run, also at the owner's request, did batches 2026-12-10-21 to -30 (Phase 1 reopened for batch 2026-12-10-25; a re-parse of all 89 pages edited in the run found no invalid reference) and stopped at the 10-batch cap; the 2026-12-10 21:26 run, also at the owner's request, did batches 2026-12-10-31 to -40 (all Phase 2, no reference reopened; batch 38 also restored "seize" on five pages where a spelling conversion had written "seise") and stopped at the 10-batch cap; the 2026-12-11 09:24 run, also at the owner's request, did batches 2026-12-11-1 to -10 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference) and stopped at the 10-batch cap; Phase 1 briefly reopened in batches 2026-12-06-2 and -3; the 2026-12-11 13:02 run, also at the owner's request, started at batch 2026-12-11-11; it did batches 2026-12-11-11 to -20 (Phase 1 reopened for batch 2026-12-11-20; `npm run test:all` passed after batch -16) and stopped at the 10-batch cap; the 2026-12-13 19:07 run started at batch 2026-12-13-1 (batch files from 2026-12-13 are numbered from 1); it did batches 2026-12-13-1 to -10 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 4 and 8) and stopped at the 10-batch cap; the 2026-12-13 20:06 run did batches 2026-12-13-11 to -20 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 14 and 18) and stopped at the 10-batch cap; the 2026-12-13 21:06 run did batches 2026-12-13-21 to -28 (all Phase 2) and was cut off; the 2026-12-14 00:03 run did batches 2026-12-14-1 to -10 (all Phase 2, no reference reopened; `npm run test:all` passed after batches 6 and 10; the refresh after batch 10 found 19 references reopened by its rewrites) and stopped at the 10-batch cap; the 2026-12-14 01:04 run did batches 2026-12-14-11 to -20 (Phase 1 reopened and completed again in batch 2026-12-14-11, the rest Phase 2; every page edited re-parses with no invalid reference; `npm run test:all` passed in the pre-commit hook on every commit) and stopped at the 10-batch cap; the 2026-12-14 02:03 run did batches 2026-12-14-21 to -30 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 24 and 28) and stopped at the 10-batch cap; the 2026-12-14 03:04 run committed no batch and was cut off; the 2026-12-14 05:04 run started at batch 2026-12-14-31; the 2026-12-14 05:04 run did batches 2026-12-14-31 to -40 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 34 and 38) and stopped at the 10-batch cap; the 2026-12-14 06:03 run did batches 2026-12-14-41 to -50 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 44 and 48) and stopped at the 10-batch cap; the 2026-12-14 07:03 run started at batch 2026-12-14-51; the 2026-12-14 07:03 run did batches 2026-12-14-51 to -54 and was cut off; the 2026-12-14 10:03 run started at batch 2026-12-14-55; it did batches 2026-12-14-55 to -64 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed in the pre-commit hook on every commit) and stopped at the 10-batch cap; the 2026-12-14 11:04 run did batches 2026-12-14-65 to -74 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 68 and 74) and stopped at the 10-batch cap; the 2026-12-14 12:03 run started at batch 2026-12-14-75; Phase 1 reopened and completed again in batch 2026-12-14-78; it did batches 2026-12-14-75 to -84 (Phase 1 reopened and completed again in batch 2026-12-14-78, the rest Phase 2; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 78 and 82) and stopped at the 10-batch cap; the 2026-12-20 19:06 run started at batch 2026-12-20-1; Phase 1 reopened and completed again in batch 2026-12-20-3; it did batches 2026-12-20-1 to -10 (Phase 1 reopened and completed again in batch 2026-12-20-3, the rest Phase 2; every page edited in the run re-parses with no invalid reference; `npm run test:all` passed after batches 4 and 8) and stopped at the 10-batch cap; the 2026-12-20 20:06 run started at batch 2026-12-20-11; it did batches 2026-12-20-11 to -20 (all Phase 2, no reference reopened; every page edited in the run re-parses with no invalid reference; `npm run test:all` passed after batches 14 and 18) and stopped at the 10-batch cap; the 2026-12-20 21:06 run started at batch 2026-12-20-21; it did batches 2026-12-20-21 to -30 (Phase 1 reopened and completed again in batch 2026-12-20-28, the rest Phase 2; every page edited after batch 27 re-parses with no invalid reference; `npm run test:all` passed after batches 24 and 30) and stopped at the 10-batch cap; the 2026-12-20 22:06 run started at batch 2026-12-20-31; it did batches 2026-12-20-31 to -40 (all Phase 2, no reference reopened; every page edited in the run re-parses with no invalid reference; `npm run test:all` passed after batches 34 and 38) and stopped at the 10-batch cap; the 2026-12-20 23:06 run started at batch 2026-12-20-41; the 2026-12-20 23:06 run did batches 2026-12-20-41 to -48 and was cut off; the 2026-12-21 03:08 run started at batch 2026-12-21-1; it did batches 2026-12-21-1 to -10 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 4 and 8) and stopped at the 10-batch cap; the 2026-12-21 04:08 run started at batch 2026-12-21-11; it did batches 2026-12-21-11 to -20 (all Phase 2, no reference reopened; every page edited re-parses with no invalid reference; `npm run test:all` passed after batches 14 and 18) and stopped at the 10-batch cap; the 2026-12-21 05:08 run started at batch 2026-12-21-21; the 2026-12-21 05:08 run did batches 2026-12-21-21 to -24 and was cut off; the 2026-12-21 08:08 run did batches 2026-12-21-25 to -34 (Phase 1 reopened for batch 2026-12-21-26) and stopped at the 10-batch cap; the 2026-12-21 08:51 run did batches 2026-12-21-35 to -44 (Phase 1 reopened and completed again in batch 2026-12-21-36, the rest Phase 2; every page edited in the run re-parses with no invalid reference; `npm run test:all` passed after batches 38, 42 and 44) and stopped at the 10-batch cap) The 2026-12-22 15:58 run, started by hand on a Tuesday outside the usual window, did batches 2026-12-22-1 to -10, all Phase 2, and stopped at the 10-batch cap. The 2026-12-22 16:38 run, also started by hand, did batches 2026-12-22-11 to -20, all Phase 2, and stopped at the 10-batch cap; the pre-push hook ran the type check and both halves of `npm run test:all` on each push (after batches 15, 14 and 20), and all passed (87 Jest suites, 1,313 tests; 80 Vitest files, 950 tests). The 2026-12-22 17:54 run, also started by hand, with the owner present and waiving the time window, did batches 2026-12-22-21 to -30, all Phase 2, and stopped at the 10-batch cap; the plan check before and after it found 43 failing references on 36 pages, all of them skips, and the pre-push hook ran the type check and both halves of `npm run test:all` after batch 30 (committed before 24, 26, 28 and 29) and again at the end of the run. The 2026-12-22 19:35 run, also started by hand, with the owner confirming spare usage outside the time window, did batches 2026-12-22-31 to -40, all Phase 2, and stopped at the 10-batch cap; 20 plans were then reworded so that every move they name can be drawn (18 accepted at first, 2 rejected, reworded and accepted). After batch 40 both halves of `npm run test:all` passed through the verifier agent (90 Jest suites, 1,342 tests; 83 Vitest files, 990 tests), and the pre-push hook passed on every push. The 2026-12-22 20:10 run, also started by hand, with the owner confirming spare usage outside the time window, did batches 2026-12-22-41 to -50, all Phase 2 (49 was committed first), and stopped at the 10-batch cap; 20 plans were reworded so that every move they name can be drawn, and all passed review. The pre-commit hook ran the full test suite on every batch: Jest 91 suites, 1,356 tests; Vitest 84 files, 1,008 tests; type check; all passed. The 2026-12-22 22:05 run, started by hand outside the time window with the owner's note "got extra usage", did batches 2026-12-22-51 to -60 (51, 56, 58 and 60 were committed last), all Phase 2, and stopped at the 10-batch cap. Reviewers had chess.js throughout, but only batch 51's used Stockfish. The pre-push hook ran the full suite on every push: Jest 91 suites, 1,356 tests; Vitest 85 files, 1,009 tests; type check; all passed. The 2026-12-22 22:24 run, started by hand outside the time window with the owner's note "i have extra usage", did batches 2026-12-22-61 to -70 (64, 66 and 70 were committed last), all Phase 2, and stopped at the 10-batch cap. A usage limit paused it from about 22:40 to 23:00. Reviewers had chess.js and Stockfish. The pre-push hook, which runs the full test suite and the type check, stood in for the `verifier` run of `test:all`; its first try failed on one unrelated frontend test (PersonalOpeningStats) while five reviewers were loading the machine, and that test passed on its own. The 2026-12-23 00:08 run did batches 2026-12-23-1 to -10 (4 and 7 were committed late, after re-review), all Phase 2, and stopped at the 10-batch cap. Reviewers used chess.js and their own knowledge, without an engine. The pre-push hook stood in for the `verifier` run of `test:all`; it passed after batches 3 and 6 (1,356 Jest, 1,027 Vitest). The 2026-12-23 01:08 run did batches 2026-12-23-11 to -20, all Phase 2, drafted and reviewed together, then committed one by one and pushed once, and stopped at the 10-batch cap. Reviewers used chess.js and their own knowledge, one with Lichess cloud evaluations. `npm run test:all` ran once through the `verifier` agent on the drafted text, before the last few plans were reworded (1,356 Jest, 1,027 Vitest, all passed); the pre-push hook then ran the suite and the type check on the final text. The 2026-12-23 04:08 run (batches -21 to -30) also stopped at the 10-batch cap; the run before it (02:09) claimed the branch and left no batches. Its drafts were reviewed by batch, so commit order differs slightly from batch order. The verifier ran both test halves after batch 26 (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran them again with the type check. The plan check ran as four parallel shards of `plan-check.js`, merged. The 2026-12-23 08:29 run (batches -31 to -40) was started by hand outside the windows; it stopped at the gate, then the owner said "got extra usage" and it ran to the 10-batch cap. Commit order differs slightly from batch order. The verifier ran both test halves in parallel (1,356 Jest, 1,027 Vitest, all passed) and the pre-push hook ran them again with the type check. The 2026-12-23 23:08 run (batches -41 to -50) stopped at the 10-batch cap. Batches were committed as their reviews finished, so page order differs slightly from batch order. Reviewers used chess.js and Stockfish 16. Page 51 of the run (E48 6.cxd5, plan 3) was committed in batch -45 after a late rewording that no reviewer had seen; it was caught before the push, rejected, reworded and accepted in a follow-up commit. The verifier ran both test halves after batch 44 (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran them again with the type check. A full plan check after batch 50 found 43 failing references, all in the skips file. The 2026-12-24 00:09 run (batches 2026-12-24-1 to -10) stopped at the 10-batch cap. Batches were committed as their reviews finished, so 7 and 8 come before 6 and 5. Three of the five reviewers used Stockfish 16 as well as chess.js. The verifier ran `test:all` after batch 4 (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran the suites again with the type check on every push. The 2026-12-24 01:04 run (batches 2026-12-24-11 to -20) stopped at the 10-batch cap. Batches were committed as their reviews finished, so 17, 19 and 20 come before 16 and 18. Only the reviewer of batch 18 reported an engine check. The verifier ran both halves of `test:all` after batch 15 (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran the suites again with the type check on every push. A full plan check after the run found 43 failing references, all in the skips file. The 2026-12-24 02:04 run (batches 2026-12-24-21 to -30) stopped at the 10-batch cap. Batches were committed as their reviews finished, so the log order is 29, 27, 25, 24, 28, 30, 26, 22, 21, 23. Most reviewers checked doubtful lines on chessdb.cn, and one with Stockfish 16. The verifier ran both halves of `test:all` after batch 22 (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran the suites again on every push. The 2026-12-24 03:04 run (batches 2026-12-24-31 to -40) stopped at the 10-batch cap. Batches were committed as their reviews finished, so the log order is 31, 34, 35, 33, 32, 37, 38, 40, 36, 39. Batch 39's reviewer and one re-reviewer used Stockfish 10. The verifier ran both halves of `test:all` after the third batch committed (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran the suites again on every push. A full plan check on the final text found 43 failing references, all in the skips file. The 2026-12-24 04:06 run claimed the branch but committed no batches. The 2026-12-24 06:05 run (batches 2026-12-24-41 to -50) stopped at the 10-batch cap; its reviewers all used Stockfish 16. The verifier's first `test:all` had one Jest failure, caused by this run rewriting an ECO file while a test read it; the rerun on the final text passed (1,356 Jest, 1,027 Vitest). A full plan check on the final text found 43 failing references, all in the skips file. The 2026-12-24 07:05 run (batches 2026-12-24-51 to -60) stopped at the 10-batch cap; its reviewers replayed lines with chess.js and had no engine. A full plan check on the final text found 43 failing references, all in the skips file. The 2026-12-24 08:05 run (batches 2026-12-24-61 to -70) stopped at the 10-batch cap; its reviewers used Stockfish 17.1. Batches were committed as their reviews finished, so the log order is 61, 64, 62, 63, 65, then 66 to 70. The verifier ran both halves of `test:all` on the final text (1,356 Jest, 1,027 Vitest, all passed). A full plan check on the final text found 43 failing references, all in the skips file. The 2026-12-24 09:05 run (batches 2026-12-24-71 to -80) stopped at the 10-batch cap; its reviewers used Stockfish 17.1. Batches were committed as their reviews finished, so the log order is 71, 73, 74, 72, 75 to 78, 80, 79. The verifier ran both halves of `test:all` partway through the run (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran them again on every push. A full plan check on the final text found 43 failing references, all in the skips file. The 2026-12-24 10:05 run (batches 2026-12-24-81 to -90) stopped at the 10-batch cap; its reviewers used Stockfish 17.1. Batches were committed as their reviews finished, so the log order is 82, 84, 81, 83, 85, 89, 90, 86 to 88. The verifier ran both halves of `test:all` on the final text (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran them again on every push. A full plan check on the final text found 43 failing references, all in the skips file. The 2026-12-24 11:05 run (batches 2026-12-24-91 to -100) stopped at the 10-batch cap; its reviewers used Stockfish 19. Batches were committed as their reviews finished, so the log order is 93, 94, 97, 99, 100, 95, 96, 98, 91, 92. The verifier ran `test:all` on the final text (1,356 Jest, 1,027 Vitest, all passed), and the pre-push hook ran the same suites on every push. A full plan check (the same script, run in four parallel parts) on the final text found 43 failing references, all in the skips file. The 2026-12-24 12:05 run (batches 2026-12-24-101 to -110) stopped at the 10-batch cap; its reviewers used Stockfish 19. The verifier ran both halves of `test:all` on the final text (1,356 Jest, 1,031 Vitest, all passed), and the pre-push hook ran the same suites on every push. A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references, all in the skips file. The 2026-12-24 13:06 run did batch 2026-12-24-111 and was cut off. The 2026-12-24 15:04 run (batches 2026-12-24-112 to -121) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). The verifier ran both halves of `test:all` with every batch of the run in place, before a last one-plan rewording in batch 121 (1,356 Jest, 1,031 Vitest, all passed), and the pre-push hook ran the same suites on every push. A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references, all in the skips file. The 2026-12-24 16:05 run (batches 2026-12-24-122 to -131) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). The verifier ran both halves of `test:all` on the final text (1,356 Jest, 1,031 Vitest, all passed). A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references, all in the skips file. The 2026-12-24 17:05 run (batches 2026-12-24-132 to -141) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). The verifier ran both halves of `test:all` on the final text (1,356 Jest, 1,031 Vitest, all passed). A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references, all in the skips file. The 2026-12-27 19:05 run (batches 2026-12-27-1 to -10) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). The verifier ran both halves of `test:all` on the final text (1,356 Jest, 1,031 Vitest, all passed), and a full plan check (the same parser, run in four parallel parts) found 43 failing references, all in the skips file. The 2026-12-27 23:05 run (batches 2026-12-27-11 to -20) stopped at the 10-batch cap; its reviewers used Stockfish 10 (npm build). The pre-push hook ran both halves of `test:all` on every push, the last on the final text (1,356 Jest, 1,031 Vitest, all passed), so the verifier agent was not used. A full plan check on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 00:06 run (batches 2026-12-28-1 to -10; batch files from 2026-12-28 are numbered from 1) stopped at the 10-batch cap. The pre-push hook ran both halves of `test:all` on every push, so the verifier agent was not used. A full plan check on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 01:10 run did batches 2026-12-28-11 and -12 and was cut off. The 2026-12-28 04:08 run (batches 2026-12-28-13 to -22) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). Batches were committed as their reviews finished, so the log order is 14, 13, 15 to 18, 20, 19, 21, 22. The verifier ran `test:all` on the final text (1,356 Jest, 1,031 Vitest, all passed), and the pre-push hook ran the same suites on every push. A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 05:08 run (batches 2026-12-28-23 to -32) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). Batches were committed as their reviews finished, so the log order is 27, 28, 23 to 26, 29, 32, 30, 31. One plan in batch 23 was committed with a move the diagram can't draw; it was reworded, accepted and fixed in batch 31's commit. The pre-push hook stood in for the `verifier` run of `test:all` (1,356 Jest, 1,031 Vitest and the type check, all passed on every push). A full plan check on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 06:08 run (batches 2026-12-28-33 to -42) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). Batches were committed as their reviews finished, so the log order is 33, 37, 39, 36, 41, 42, 34, 35, 38, 40. The pre-push hook stood in for the `verifier` run of `test:all` (1,356 Jest, 1,031 Vitest and the type check, all passed on every push). A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 07:08 run (batches 2026-12-28-43 to -52) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). Batches were committed as their reviews finished, so the log order is 43 to 50, 52, 51. The `verifier` agent ran `npm run test:all` once, on the final text, rather than every fourth batch; the pre-push hook ran the same suites and the type check on every push. 1,356 Jest and 1,031 Vitest tests, all passed on the final text. A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 08:10 run claimed the branch and committed nothing. The 2026-12-28 09:08 run (batches 2026-12-28-53 to -62) stopped at the 10-batch cap; its reviewers used chess.js and mostly Stockfish. Batches were committed as their reviews finished, so the log order is 56, 60, 62, 55, 57, 53, 58, 59, 54, 61, and one batch-57 plan was reworded in a separate commit because its reference did not parse. The `verifier` agent ran `npm run test:all` once, on the final text, rather than every fourth batch: 1,031 Vitest tests passed and Jest passed (count not captured). A full plan check (the same parser, run in four parallel parts) before batch 53 and on the final text found 43 failing references, all in the skips file. The 2026-12-28 10:08 run did batches 2026-12-28-63 to -72 and stopped at the 10-batch cap; they were committed as their reviews finished, so the log order is 64, 63, 65, 67, 66, 68, 69, 70, 71, 72. The `verifier` agent ran `npm run test:all` after the fourth batch and on the final text: 1,356 Jest and 1,031 Vitest tests passed both times. The 2026-12-28 11:08 run (batches 2026-12-28-73 to -82) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). The log order is 73 to 79, 81, 80, 82. The `verifier` agent ran `npm run test:all` once, after the seventh batch, rather than every fourth batch; the pre-push hook ran the same suites and the type check on every push, the last on the final text: 1,356 Jest and 1,031 Vitest tests, all passed. One batch 76 plan whose reference did not parse was reworded in batch 77's commit. A full plan check (the same parser, run in four parallel parts) on the final text found 43 failing references on 36 pages, all in the skips file. The 2026-12-28 12:08 run (batches 2026-12-28-83 to -92) stopped at the 10-batch cap; its reviewers used Stockfish 19 (lite). Rejected fields took the reviewer's own wording, some lightly adjusted so the plans diagram can read them, with no second review; 2 plans were restored. The log order is 83 to 90, 92, 91. The `verifier` agent ran `npm run test:all` once, after the eighth batch, rather than every fourth batch: 1,356 Jest and 1,031 Vitest tests passed. One push was refused because a UI test timed out while two test runs shared the machine; it passed when run alone. A full plan check (the same parser, run in four parallel parts) before batch 83 and on the final text found 43 failing references, all in the skips file.

## Batches

| UTC              | Phase | Pages | Fixed / ok / needs-research | Reviewer accept / reject | Parser changes |
| ---------------- | ----- | ----- | --------------------------- | ------------------------ | -------------- |
| 2026-11-09 01:40 | 1     | 10    | 10 / 0 / 0                  | 24 / 1 (fixed, re-accepted) | none        |
| 2026-11-09 02:12 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none        |
| 2026-11-09 02:22 | 1     | 10    | 10 / 0 / 0                  | 18 / 4 (fixed, re-accepted) | none; 1 skip added |
| 2026-11-09 02:28 | 1     | 10    | 10 / 0 / 0                  | 18 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 02:31 | 1     | 10    | 9 / 0 / 1                   | 18 / 0                   | none; 1 skip added |
| 2026-11-09 02:40 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none |
| 2026-11-09 02:39 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none |
| 2026-11-09 02:44 | 1     | 10    | 10 / 0 / 0                  | 18 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 02:47 | 1     | 10    | 10 / 0 / 0                  | 16 / 4 (fixed, re-accepted) | none |
| 2026-11-09 02:52 | 1     | 10    | 10 / 0 / 0                  | 17 / 3 (fixed, re-accepted) | none |
| 2026-11-09 02:56 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed twice, re-accepted) | none |
| 2026-11-09 03:00 | 1     | 11    | 11 / 0 / 0                  | 18 / 2 (fixed, re-accepted) | none; includes a fix to a batch-3 page |
| 2026-11-09 03:06 | 1     | 10    | 10 / 0 / 0                  | 18 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 03:10 | 1     | 10    | 10 / 0 / 0                  | 15 / 5 (fixed, re-accepted) | none |
| 2026-11-09 03:15 | 1     | 10    | 10 / 0 / 0                  | 16 / 4 (fixed, re-accepted) | none |
| 2026-11-09 03:20 | 1     | 11    | 11 / 0 / 0                  | 15 / 6 (fixed, re-accepted) | none; includes a fix to a batch-14 page |
| 2026-11-09 07:19 | 1     | 10    | 10 / 0 / 0                  | 38 / 0                   | none |
| 2026-11-09 07:24 | 1     | 10    | 10 / 0 / 0                  | 26 / 3 (fixed, re-accepted) | none |
| 2026-11-09 07:29 | 1     | 10    | 10 / 0 / 0                  | 30 / 2 (1 plan reverted to old text) | none |
| 2026-11-09 07:34 | 1     | 10    | 10 / 0 / 0                  | 34 / 3 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 07:39 | 1     | 10    | 10 / 0 / 0                  | 26 / 2 (fixed, re-accepted) | none |
| 2026-11-09 07:43 | 1     | 10    | 10 / 0 / 0                  | 28 / 1 (fixed, re-accepted) | none |
| 2026-11-09 07:47 | 1     | 10    | 10 / 0 / 0                  | 31 / 0                   | none (batch 2026-11-23-45) |
| 2026-11-09 07:51 | 1     | 10    | 10 / 0 / 0                  | 38 / 1 (fixed, re-accepted) | none |
| 2026-11-09 07:55 | 1     | 10    | 10 / 0 / 0                  | 29 / 4 (fixed, re-accepted) | none |
| 2026-11-09 07:59 | 1     | 10    | 10 / 0 / 0                  | 36 / 0                   | none |
| 2026-11-09 08:03 | 1     | 10    | 10 / 0 / 0                  | 31 / 2 (fixed, re-accepted) | none |
| 2026-11-09 08:07 | 1     | 10    | 10 / 0 / 0                  | 29 / 1 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 08:11 | 1     | 10    | 10 / 0 / 0                  | 34 / 2 (fixed, re-accepted) | none |
| 2026-11-09 08:14 | 1     | 10    | 10 / 0 / 0                  | 34 / 0                   | none |
| 2026-11-09 08:18 | 1     | 10    | 10 / 0 / 0                  | 30 / 3 (fixed, re-accepted) | none |
| 2026-11-09 08:22 | 1     | 10    | 10 / 0 / 0                  | 31 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 08:25 | 1     | 10    | 10 / 0 / 0                  | 33 / 0                   | none |
| 2026-11-09 08:29 | 1     | 10    | 10 / 0 / 0                  | 30 / 2 (fixed, re-accepted) | none |
| 2026-11-09 08:32 | 1     | 10    | 10 / 0 / 0                  | 32 / 1 (fixed, re-accepted) | none |
| 2026-11-09 08:36 | 1     | 10    | 10 / 0 / 0                  | 33 / 3 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 08:40 | 1     | 10    | 10 / 0 / 0                  | 31 / 1 (fixed, re-accepted) | none |
| 2026-11-09 08:44 | 1     | 10    | 9 / 0 / 1                   | 33 / 2 (1 plan reverted, needs-research) | none; 1 skip added |
| 2026-11-09 08:48 | 1     | 10    | 10 / 0 / 0                  | 30 / 1 (fixed, re-accepted) | none |
| 2026-11-09 08:51 | 1     | 10    | 10 / 0 / 0                  | 36 / 1 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 12:16 | 1     | 10    | 10 / 0 / 0                  | 32 / 1 (fixed, re-accepted) | none |
| 2026-11-09 12:20 | 1     | 10    | 10 / 0 / 0                  | 38 / 1 (fixed, re-accepted) | none |
| 2026-11-09 12:25 | 1     | 10    | 10 / 0 / 0                  | 32 / 2 (fixed, re-accepted) | none |
| 2026-11-09 12:29 | 1     | 10    | 10 / 0 / 0                  | 34 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 12:33 | 1     | 10    | 10 / 0 / 0                  | 29 / 5 (fixed, re-accepted) | none |
| 2026-11-09 12:37 | 1     | 10    | 10 / 0 / 0                  | 36 / 0                   | none |
| 2026-11-09 12:42 | 1     | 10    | 10 / 0 / 0                  | 36 / 1 (fixed, re-accepted) | none |
| 2026-11-09 12:46 | 1     | 10    | 10 / 0 / 0                  | 35 / 1 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 788 Vitest) |
| 2026-11-09 12:50 | 1     | 10    | 9 / 0 / 1                   | 31 / 3 (2 fixed, re-accepted; 1 plan restored, needs-research) | none |
| 2026-11-09 12:55 | 1     | 10    | 10 / 0 / 0                  | 24 / 2 (fixed, re-accepted) | none |
| 2026-11-09 12:59 | 1     | 10    | 10 / 0 / 0                  | 35 / 5 (fixed, re-accepted) | none |
| 2026-11-09 13:03 | 1     | 10    | 10 / 0 / 0                  | 35 / 1 (fixed, re-accepted) | none |
| 2026-11-09 13:07 | 1     | 10    | 10 / 0 / 0                  | 29 / 2 (fixed, re-accepted) | none |
| 2026-11-09 13:11 | 1     | 10    | 10 / 0 / 0                  | 29 / 7 (fixed, re-accepted) | none |
| 2026-11-09 13:15 | 1     | 10    | 10 / 0 / 0                  | 32 / 4 (fixed, re-accepted) | none |
| 2026-11-15 19:16 | 1     | 10    | 9 / 1 / 0                   | 14 / 2 (fixed, re-accepted) | none; 1 skip added |
| 2026-11-15 19:20 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none |
| 2026-11-15 19:24 | 1     | 10    | 10 / 0 / 0                  | 19 / 2 (fixed, re-accepted) | none |
| 2026-11-15 19:29 | 1     | 10    | 10 / 0 / 0                  | 17 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-push hook) |
| 2026-11-15 19:34 | 1     | 13    | 13 / 0 / 0                  | 26 / 4 (fixed, re-accepted) | none; includes 3 follow-ups to batch 2026-11-15-4 |
| 2026-11-15 19:37 | 1     | 10    | 10 / 0 / 0                  | 18 / 1 (fixed, re-accepted) | none |
| 2026-11-15 19:41 | 1     | 10    | 10 / 0 / 0                  | 26 / 0                   | none |
| 2026-11-15 19:45 | 1     | 10    | 10 / 0 / 0                  | 18 / 4 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-push hook) |
| 2026-11-15 19:49 | 1     | 10    | 10 / 0 / 0                  | 13 / 2 (fixed, re-accepted) | none |
| 2026-11-15 19:54 | 1     | 10    | 10 / 0 / 0                  | 19 / 4 (fixed, re-accepted) | none |
| 2026-11-15 19:57 | 1     | 10    | 10 / 0 / 0                  | 15 / 2 (fixed, re-accepted) | none |
| 2026-11-15 20:03 | 1     | 10    | 9 / 0 / 1                   | 16 / 4 (3 fixed, re-accepted; 1 plan left as it was, needs-research) | none |
| 2026-11-15 20:10 | 1     | 10    | 10 / 0 / 0                  | 19 / 4 (fixed, re-accepted) | none |
| 2026-11-15 20:15 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none |
| 2026-11-15 20:20 | 1     | 10    | 10 / 0 / 0                  | 17 / 2 (fixed, re-accepted) | none |
| 2026-11-15 20:23 | 1     | 10    | 10 / 0 / 0                  | 15 / 0                   | none |
| 2026-11-15 20:27 | 1     | 10    | 10 / 0 / 0                  | 14 / 1 (fixed, re-accepted) | none |
| 2026-11-15 20:32 | 1     | 10    | 10 / 0 / 0                  | 18 / 2 (fixed, re-accepted) | none |
| 2026-11-15 20:37 | 1     | 10    | 10 / 0 / 0                  | 14 / 2 (fixed, re-accepted) | none |
| 2026-11-15 20:43 | 1     | 10    | 10 / 0 / 0                  | 21 / 1 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-push hook) |
| 2026-11-15 20:48 | 1     | 10    | 10 / 0 / 0                  | 26 / 1 (fixed, re-accepted) | none |
| 2026-11-15 20:53 | 1     | 10    | 10 / 0 / 0                  | 17 / 2 (fixed, re-accepted) | none |
| 2026-11-15 20:59 | 1     | 10    | 10 / 0 / 0                  | 23 / 1 (fixed, re-accepted) | none |
| 2026-11-15 21:03 | 1     | 10    | 10 / 0 / 0                  | 24 / 0                   | none; `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-push hook) |
| 2026-11-15 21:08 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none |
| 2026-11-15 21:12 | 1     | 10    | 10 / 0 / 0                  | 16 / 1 (fixed, re-accepted) | none |
| 2026-11-15 21:18 | 1     | 10    | 10 / 0 / 0                  | 22 / 4 (fixed, re-accepted) | none |
| 2026-11-16 00:19 | 1     | 10    | 10 / 0 / 0                  | 27 / 2 (fixed, re-accepted) | none |
| 2026-11-16 00:19 | 1     | 10    | 10 / 0 / 0                  | 22 / 0                   | none |
| 2026-11-16 00:22 | 1     | 10    | 10 / 0 / 0                  | 22 / 0                   | none |
| 2026-11-16 00:25 | 1     | 10    | 10 / 0 / 0                  | 19 / 0                   | none; `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-push hook) |
| 2026-11-16 00:28 | 1     | 10    | 10 / 0 / 0                  | 18 / 1 (held for re-review in batch 6) | none |
| 2026-11-16 00:32 | 1     | 11    | 11 / 0 / 0                  | 22 / 1 (held for re-review in batch 7) | none; includes a follow-up to a batch-5 page |
| 2026-11-16 00:35 | 1     | 11    | 11 / 0 / 0                  | 22 / 2 (held for re-review in batch 9) | none; includes a follow-up to a batch-6 page |
| 2026-11-16 00:37 | 1     | 10    | 10 / 0 / 0                  | 18 / 1 (held for re-review in batch 9) | none; `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-push hook) |
| 2026-11-16 00:41 | 1     | 13    | 13 / 0 / 0                  | 18 / 2 (held for re-review in batch 11) | none; includes three follow-ups to batches 7-8 |
| 2026-11-16 00:42 | 1     | 10    | 10 / 0 / 0                  | 14 / 0                   | none |
| 2026-11-16 00:46 | 1     | 12    | 12 / 0 / 0                  | 24 / 1 (held for re-review in batch 12) | none; includes two follow-ups to batch 9 |
| 2026-11-16 00:48 | 1     | 11    | 11 / 0 / 0                  | 15 / 2 (held for re-review in batch 13) | none; includes a follow-up to batch 11; `npm run test:all` passed (pre-push hook) |
| 2026-11-16 00:51 | 1     | 13    | 12 / 0 / 1                  | 18 / 1 (second rejection: old text kept, needs-research) | none; 1 skip added; includes three follow-ups to batch 12 |
| 2026-11-16 00:53 | 1     | 10    | 10 / 0 / 0                  | 17 / 1 (held for re-review in batch 15) | none |
| 2026-11-16 00:56 | 1     | 11    | 10 / 0 / 1                  | 20 / 2 (1 held for re-review in batch 16; 1 second rejection, old text kept) | none; includes a follow-up to batch 14 |
| 2026-11-16 00:58 | 1     | 11    | 11 / 0 / 0                  | 23 / 0                   | none; includes a follow-up to batch 15; `npm run test:all` passed (pre-push hook) |
| 2026-11-16 01:01 | 1     | 10    | 10 / 0 / 0                  | 23 / 0                   | none |
| 2026-11-16 01:03 | 1     | 10    | 10 / 0 / 0                  | 15 / 3 (held for re-review in batch 19) | none |
| 2026-11-16 01:06 | 1     | 13    | 13 / 0 / 0                  | 19 / 2 (held for re-review in batch 21) | none; includes three follow-ups to batch 18 |
| 2026-11-16 01:07 | 1     | 10    | 10 / 0 / 0                  | 14 / 0                   | none; `npm run test:all` passed (pre-push hook) |
| 2026-11-16 01:10 | 1     | 12    | 12 / 0 / 0                  | 24 / 2 (held for re-review in batch 22) | none; includes two follow-ups to batch 19 |
| 2026-11-16 01:13 | 1     | 12    | 11 / 0 / 1                  | 16 / 2 (1 held for batch 23; 1 second rejection, old text kept) | none; 1 skip added; includes two follow-ups to batch 21 |
| 2026-11-16 01:15 | 1     | 11    | 10 / 0 / 1                  | 16 / 4 (held for re-review in batch 24) | none; includes a follow-up to batch 22 |
| 2026-11-16 01:20 | 1     | 14    | 13 / 0 / 1                  | 15 / 4 (3 held for batch 26; 1 second rejection, old text kept) | none; includes four follow-ups to batch 23; `npm run test:all` passed (pre-push hook) |
| 2026-11-16 01:20 | 1     | 10    | 10 / 0 / 0                  | 15 / 3 (held for re-review in batch 26) | none |
| 2026-11-16 01:22 | 1     | 5     | 4 / 0 / 1                   | 5 / 1 (second rejection, old text kept) | none; follow-ups to batches 24-25 only |
| 2026-11-16 01:25 | 1     | 10    | 10 / 0 / 0                  | 8 / 4 (fixed, re-accepted) | none |
| 2026-11-16 02:30 | 1     | 10    | 10 / 0 / 0                  | 21 / 0                   | none; 3 skips added for earlier needs-research pages |
| 2026-11-16 05:14 | 1     | 10    | 10 / 0 / 0                  | 30 / 2 (fixed, re-accepted) | none |
| 2026-11-16 05:15 | 1     | 10    | 10 / 0 / 0                  | 17 / 2 (fixed, re-accepted) | none |
| 2026-11-16 05:19 | 1     | 10    | 10 / 0 / 0                  | 20 / 2 (fixed, re-accepted) | none |
| 2026-11-16 05:23 | 1     | 10    | 9 / 0 / 1                   | 22 / 4 (3 fixed and re-accepted; 1 second rejection, old text kept) | none; 1 skip added; `npm run test:all` passed via verifier (1,203 Jest, 819 Vitest) |
| 2026-11-16 05:25 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none |
| 2026-11-16 05:28 | 1     | 10    | 10 / 0 / 0                  | 20 / 0                   | none |
| 2026-11-16 05:30 | 1     | 10    | 10 / 0 / 0                  | 19 / 2 (fixed, re-accepted) | none |
| 2026-11-16 05:31 | 1     | 10    | 9 / 0 / 1                   | 20 / 3 (2 fixed and re-accepted; 1 second rejection, old text kept) | none |
| 2026-11-16 05:35 | 1     | 0     | -                           | -                        | refresh only; `npm run test:all` passed via verifier after batch 36 (1,203 Jest, 819 Vitest) |
| 2026-11-16 05:42 | 1     | 10    | 10 / 0 / 0                  | 25 / 2 (fixed, re-accepted) | none (batch 37) |
| 2026-11-16 05:42 | 1     | 10    | 10 / 0 / 0                  | 20 / 0                   | none (batch 39; batch 38 committed next) |
| 2026-11-16 05:42 | 1     | 10    | 10 / 0 / 0                  | 29 / 2 (fixed, re-accepted) | none (batch 38) |
| 2026-11-16 05:46 | 1     | 10    | 10 / 0 / 0                  | 24 / 1 (spelling, fixed) | none (batch 40) |
| 2026-11-16 05:48 | 1     | 10    | 10 / 0 / 0                  | 15 / 2 (fixed, re-accepted) | none (batch 41) |
| 2026-11-16 05:53 | 1     | 10    | 10 / 0 / 0                  | 15 / 5 (fixed, re-accepted) | none (batch 42) |
| 2026-11-16 05:58 | 1     | 10    | 10 / 0 / 0                  | 22 / 1 (fixed, re-accepted) | none (batch 43) |
| 2026-11-16 05:58 | 1     | 10    | 10 / 0 / 0                  | 18 / 0                   | none (batch 44) |
| 2026-11-16 06:01 | 1     | 10    | 10 / 0 / 0                  | 17 / 0                   | none (batch 45); `npm run test:all` passed via verifier after batch 44 (1,203 Jest, 819 Vitest) |
| 2026-11-16 06:07 | 1     | 10    | 10 / 0 / 0                  | 21 / 1 (fixed, re-accepted) | none (batch 46) |
| 2026-11-16 06:09 | 1     | 10    | 10 / 0 / 0                  | 23 / 2 (fixed, re-accepted) | none (batch 47) |
| 2026-11-16 06:10 | 1     | 10    | 9 / 0 / 1                   | 25 / 5 (4 fixed and re-accepted; 1 second rejection, old text kept) | none (batch 48) |
| 2026-11-16 06:20 | 1     | 10    | 10 / 0 / 0                  | 16 / 2 (fixed, re-accepted) | none (batch 49) |
| 2026-11-16 06:23 | 1     | 10    | 10 / 0 / 0                  | 23 / 2 (fixed, re-accepted) | none (batch 50) |
| 2026-11-16 06:24 | 1     | 10    | 10 / 0 / 0                  | 22 / 6 (fixed, re-accepted) | none (batch 51) |
| 2026-11-16 06:30 | 1     | 10    | 10 / 0 / 0                  | 20 / 3 (fixed, re-accepted) | none (batch 52); `npm run test:all` passed via verifier after batch 51 (1,203 Jest, 819 Vitest) |
| 2026-11-16 06:33 | 1     | 10    | 10 / 0 / 0                  | 23 / 1 (fixed, re-accepted) | none (batch 53) |
| 2026-11-16 06:35 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none (batch 54) |
| 2026-11-16 06:39 | 1     | 10    | 9 / 0 / 1                   | 24 / 9 (8 fixed and re-accepted; 1 second rejection, old text kept) | none (batch 55); 1 skip added |
| 2026-11-16 10:13 | 1     | 10    | 10 / 0 / 0                  | 36 / 4 (fixed, re-accepted) | none (batch 56) |
| 2026-11-16 10:15 | 1     | 10    | 10 / 0 / 0                  | 24 / 1 (fixed, re-accepted) | none (batch 57) |
| 2026-11-16 10:21 | 1     | 10    | 9 / 0 / 1                   | 30 / 2 (1 fixed and re-accepted; 1 plan reverted, needs-research) | none (batch 58); 1 skip added |
| 2026-11-16 10:25 | 1     | 10    | 10 / 0 / 0                  | 31 / 1 (fixed, re-accepted) | none (batch 59) |
| 2026-11-16 10:27 | 1     | 10    | 10 / 0 / 0                  | 22 / 0                   | none (batch 60); `npm run test:all` passed via verifier after batch 59 (1,203 Jest, 819 Vitest) |
| 2026-11-16 10:30 | 1     | 10    | 10 / 0 / 0                  | 21 / 0                   | none (batch 61) |
| 2026-11-16 10:32 | 1     | 10    | 10 / 0 / 0                  | 17 / 0                   | none (batch 62) |
| 2026-11-16 10:36 | 1     | 10    | 10 / 0 / 0                  | 16 / 3 (1 fixed and re-accepted; 2 dropped, old text kept) | none (batch 63) |
| 2026-11-16 10:38 | 1     | 10    | 10 / 0 / 0                  | 15 / 0                   | none (batch 64) |
| 2026-11-16 10:44 | 1     | 10    | 10 / 0 / 0                  | 18 / 3 (fixed, re-accepted) | none (batch 65); `npm run test:all` passed via verifier after batch 63 (1,203 Jest, 819 Vitest) |
| 2026-11-16 10:45 | 1     | 10    | 10 / 0 / 0                  | 16 / 0                   | none (batch 66) |
| 2026-11-16 10:49 | 1     | 10    | 8 / 0 / 2                   | 14 / 3 (3 plans reverted, needs-research) | none (batch 67); 3 skips added; spelling follow-up on 4 pages of batches 65-66 |
| 2026-11-16 10:52 | 1     | 10    | 9 / 0 / 1                   | 18 / 0                   | none (batch 68); `npm run test:all` passed via verifier after batch 67 (1,203 Jest, 819 Vitest) |
| 2026-11-16 11:17 | 1     | 10    | 10 / 0 / 0                  | 28 / 2 (fixed, re-accepted) | none (batch 69) |
| 2026-11-16 11:23 | 1     | 10    | 10 / 0 / 0                  | 23 / 4 (fixed, re-accepted) | none (batch 70) |
| 2026-11-16 11:29 | 1     | 10    | 10 / 0 / 0                  | 33 / 2 (fixed, re-accepted) | none (batch 71) |
| 2026-11-16 11:33 | 1     | 10    | 9 / 0 / 1                   | 31 / 4 (3 fixed and re-accepted; 1 plan rejected twice, old text kept) | none (batch 72); 1 skip added; `npm run test:all` passed via verifier after batch 71 (1,203 Jest, 819 Vitest) |
| 2026-11-16 11:38 | 1     | 10    | 10 / 0 / 0                  | 33 / 2 (fixed, re-accepted) | none (batch 73) |
| 2026-11-16 11:45 | 1     | 10    | 10 / 0 / 0                  | 33 / 1 (fixed, re-accepted) | none (batch 74) |
| 2026-11-16 11:50 | 1     | 10    | 10 / 0 / 0                  | 30 / 2 (fixed, re-accepted) | none (batch 75) |
| 2026-11-16 11:54 | 1     | 10    | 10 / 0 / 0                  | 33 / 2 (fixed, re-accepted) | none (batch 76); `npm run test:all` passed via verifier after batch 75 (1,203 Jest, 819 Vitest) |
| 2026-11-16 11:58 | 1     | 10    | 9 / 0 / 1                   | 25 / 5 (4 fixed and re-accepted; 1 plan rejected twice, old text kept) | none (batch 77) |
| 2026-11-22 19:16 | 1     | 10    | 10 / 0 / 0                  | 18 / 1 (fixed, re-accepted) | none (batch 2026-11-22-1) |
| 2026-11-22 19:22 | 1     | 10    | 10 / 0 / 0                  | 18 / 0 | none (batch 2026-11-22-2) |
| 2026-11-22 19:28 | 1     | 14    | 14 / 0 / 0                  | 30 / 3 (fixed; 1 re-accepted, 2 spelling) | none (batch 2026-11-22-3) |
| 2026-11-22 19:33 | 1     | 10    | 9 / 0 / 1                  | 18 / 2 (1 plan rejected twice, old text kept) | none (batch 2026-11-22-4); `npm run test:all` passed via the verifier after this batch (1,203 Jest, 819 Vitest) |
| 2026-11-22 19:39 | 1     | 10    | 10 / 0 / 0                  | 21 / 2 (fixed, re-accepted) | none (batch 2026-11-22-5) |
| 2026-11-22 19:43 | 1     | 10    | 10 / 0 / 0                  | 15 / 2 (fixed, re-accepted) | none (batch 2026-11-22-6) |
| 2026-11-22 19:47 | 1     | 10    | 10 / 0 / 0                  | 20 / 2 (fixed, re-accepted) | none (batch 2026-11-22-7) |
| 2026-11-22 19:52 | 1     | 10    | 10 / 0 / 0                  | 15 / 2 (fixed, re-accepted) | none (batch 2026-11-22-8); `npm run test:all` passed via the verifier after this batch (1,203 Jest, 819 Vitest) |
| 2026-11-22 19:57 | 1     | 10    | 10 / 0 / 0                  | 20 / 4 (fixed, re-accepted) | none (batch 2026-11-22-9) |
| 2026-11-22 20:03 | 1     | 10    | 9 / 0 / 1                  | 19 / 5 (4 fixed and re-accepted; 1 plan rejected twice, old text kept) | none (batch 2026-11-22-10) |
| 2026-11-22 20:21 | 1     | 10    | 10 / 0 / 0                  | 28 / 2 (fixed, re-accepted) | none (batch 2026-11-22-11) |
| 2026-11-22 20:23 | 1     | 10    | 10 / 0 / 0                  | 32 / 1 (fixed, re-accepted) | none; 1 skip added (batch 2026-11-22-12) |
| 2026-11-22 20:29 | 1     | 10    | 10 / 0 / 0                  | 26 / 1 (fixed, re-accepted) | none (batch 2026-11-22-13) |
| 2026-11-22 20:31 | 1     | 10    | 10 / 0 / 0                  | 31 / 2 (fixed, re-accepted) | none (batch 2026-11-22-14) |
| 2026-11-22 20:36 | 1     | 10    | 10 / 0 / 0                  | 33 / 1 (fixed, re-accepted) | none (batch 2026-11-22-15); `npm run test:all` passed via the verifier after batch 2026-11-22-14 (1,203 Jest, 819 Vitest) |
| 2026-11-22 20:38 | 1     | 10    | 10 / 0 / 0                  | 31 / 0 | none (batch 2026-11-22-16) |
| 2026-11-22 20:42 | 1     | 10    | 9 / 0 / 1                   | 30 / 4 (2 fixed and re-accepted; 1 plan rejected twice, old text kept) | none; 1 skip added (batch 2026-11-22-17) |
| 2026-11-22 20:44 | 1     | 10    | 10 / 0 / 0                  | 27 / 1 (fixed, re-accepted) | none (batch 2026-11-22-18) |
| 2026-11-22 20:48 | 1     | 10    | 9 / 0 / 1                   | 27 / 3 (1 fixed and re-accepted; 1 plan rejected twice, old text kept) | none (batch 2026-11-22-19) |
| 2026-11-22 20:49 | 1     | 10    | 10 / 0 / 0                  | 29 / 0 | none (batch 2026-11-22-20) |
| 2026-11-22 21:22 | 1     | 10    | 10 / 0 / 0                  | 34 / 1 (fixed, re-accepted) | none (batch 2026-11-22-21) |
| 2026-11-22 21:25 | 1     | 10    | 10 / 0 / 0                  | 29 / 1 (fixed, re-accepted) | none (batch 2026-11-22-22) |
| 2026-11-22 21:31 | 1     | 11    | 11 / 0 / 0                  | 23 / 4 (fixed, re-accepted) | none (batch 2026-11-22-23; includes a fix to a batch-22 page) |
| 2026-11-22 21:35 | 1     | 10    | 10 / 0 / 0                  | 36 / 2 (fixed, re-accepted) | none (batch 2026-11-22-24) |
| 2026-11-22 21:39 | 1     | 10    | 10 / 0 / 0                  | 35 / 3 (fixed, re-accepted) | none (batch 2026-11-22-25); `npm run test:all` passed via the verifier after batch 2026-11-22-24 (1,203 Jest, 819 Vitest) |
| 2026-11-22 21:44 | 1     | 10    | 10 / 0 / 0                  | 31 / 3 (fixed, re-accepted) | none (batch 2026-11-22-26) |
| 2026-11-22 21:49 | 1     | 10    | 10 / 0 / 0                  | 27 / 6 (fixed, re-accepted) | none (batch 2026-11-22-27) |
| 2026-11-22 21:54 | 1     | 10    | 10 / 0 / 0                  | 41 / 2 (fixed, re-accepted) | none (batch 2026-11-22-28) |
| 2026-11-22 21:56 | 1     | 10    | 10 / 0 / 0                  | 35 / 0 | none (batch 2026-11-22-29) |
| 2026-11-22 21:59 | 1     | 10    | 10 / 0 / 0                  | 34 / 0 | none (batch 2026-11-22-30); `npm run test:all` passed via the verifier after batch 2026-11-22-29 (1,203 Jest, 819 Vitest) |
| 2026-11-22 22:18 | 1     | 10    | 10 / 0 / 0                  | 28 / 3 (fixed, re-accepted) | none (batch 2026-11-22-31) |
| 2026-11-22 22:25 | 1     | 10    | 10 / 0 / 0                  | 29 / 1 (fixed, re-accepted) | none (batch 2026-11-22-32) |
| 2026-11-22 22:29 | 1     | 10    | 10 / 0 / 0                  | 25 / 0 | none (batch 2026-11-22-33) |
| 2026-11-22 22:34 | 1     | 10    | 9 / 0 / 1                  | 24 / 1 (1 restored, needs-research) | none (batch 2026-11-22-34); run stopped early at the owner's request after 4 batches, so the every-fourth-batch `npm run test:all` was not run this time |
| 2026-11-22 23:16 | 1     | 10    | 10 / 0 / 0                  | 35 / 3 (fixed, re-accepted) | none (batch 2026-11-22-35) |
| 2026-11-22 23:22 | 1     | 10    | 10 / 0 / 0                  | 39 / 2 (fixed, re-accepted) | none (batch 2026-11-22-36) |
| 2026-11-22 23:27 | 1     | 10    | 10 / 0 / 0                  | 32 / 0 | none (batch 2026-11-22-37) |
| 2026-11-22 23:33 | 1     | 10    | 10 / 0 / 0                  | 38 / 1 (fixed, re-accepted) | none (batch 2026-11-22-38); `npm run test:all` passed in the pre-push hook on every push this run (1,203 Jest, 819 Vitest) |
| 2026-11-22 23:39 | 1     | 10    | 10 / 0 / 0                  | 37 / 1 (fixed, re-accepted; 1 citation removed) | none (batch 2026-11-22-39); `npm run test:all` passed via the verifier after batch 2026-11-22-38 (1,203 Jest, 819 Vitest) |
| 2026-11-23 03:19 | 1     | 10    | 9 / 0 / 1                   | 37 / 7 (6 fixed, re-accepted; 1 restored, needs-research) | none (batch 2026-11-23-1) |
| 2026-11-23 03:24 | 1     | 10    | 10 / 0 / 0                  | 37 / 0 | none (batch 2026-11-23-2) |
| 2026-11-23 03:27 | 1     | 10    | 10 / 0 / 0                  | 31 / 1 (Motzko 10...Ne7 plan 2 held back on old text, resubmitted in batch 4) | none (batch 2026-11-23-3) |
| 2026-11-23 03:32 | 1     | 11    | 11 / 0 / 0                  | 36 / 2 (fixed, re-accepted) | none (batch 2026-11-23-4, includes a follow-up to a batch-3 page); `npm run test:all` passed via the verifier (1,203 Jest, 819 Vitest) |
| 2026-11-23 03:36 | 1     | 10    | 9 / 0 / 1                   | 36 / 3 (1 fixed, re-accepted; 1 restored, needs-research; 1 skip added) | none (batch 2026-11-23-5) |
| 2026-11-23 03:43 | 1     | 10    | 10 / 0 / 0                  | 32 / 2 (fixed, re-accepted) | none (batch 2026-11-23-6) |
| 2026-11-23 04:14 | 1     | 10    | 10 / 0 / 0                  | 29 / 0 | none (batch 2026-11-23-7) |
| 2026-11-23 04:19 | 1     | 10    | 10 / 0 / 0                  | 31 / 0 | none (batch 2026-11-23-8) |
| 2026-11-23 04:23 | 1     | 10    | 10 / 0 / 0                  | 24 / 1 (fixed, re-accepted) | none (batch 2026-11-23-9) |
| 2026-11-23 04:27 | 1     | 10    | 10 / 0 / 0                  | 29 / 0 | none (batch 2026-11-23-10); `npm run test:all` passed via the verifier after batch 2026-11-23-9 (1,203 Jest, 819 Vitest) |
| 2026-11-23 04:31 | 1     | 10    | 10 / 0 / 0                  | 16 / 3 (fixed, re-accepted) | none (batch 2026-11-23-11) |
| 2026-11-23 04:34 | 1     | 10    | 10 / 0 / 0                  | 18 / 0 | none (batch 2026-11-23-12) |
| 2026-11-23 04:38 | 1     | 10    | 10 / 0 / 0                  | 23 / 1 (fixed, re-accepted) | none (batch 2026-11-23-13) |
| 2026-11-23 04:43 | 1     | 10    | 8 / 0 / 2                  | 23 / 6 (2 fixed, re-accepted; 3 plans restored, needs-research) | none (batch 2026-11-23-14); 2 skips added; `npm run test:all` passed via the verifier after batch 2026-11-23-13 (1,203 Jest, 819 Vitest) |
| 2026-11-23 04:48 | 1     | 10    | 9 / 0 / 1                  | 18 / 7 (5 fixed, re-accepted; 1 plan restored, needs-research) | none (batch 2026-11-23-15); 1 skip added |
| 2026-11-23 04:52 | 1     | 10    | 9 / 0 / 1                  | 23 / 5 (3 fixed, re-accepted; 1 plan restored, needs-research) | none (batch 2026-11-23-16) |
| 2026-11-23 05:13 | 1     | 10    | 10 / 0 / 0                  | 25 / 2 (fixed, re-accepted) | none (batch 2026-11-23-17) |
| 2026-11-23 05:19 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none (batch 2026-11-23-18) |
| 2026-11-23 05:23 | 1     | 10    | 10 / 0 / 0                  | 28 / 1 (fixed, re-accepted) | none (batch 2026-11-23-19) |
| 2026-11-23 05:28 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none (batch 2026-11-23-20) |
| 2026-11-23 05:31 | 1     | 10    | 10 / 0 / 0                  | 18 / 3 (fixed, re-accepted) | none (batch 2026-11-23-21); `npm run test:all` passed via the verifier after batch 2026-11-23-20 (1,203 Jest, 819 Vitest) |
| 2026-11-23 05:35 | 1     | 10    | 10 / 0 / 0                  | 21 / 0 | none (batch 2026-11-23-22) |
| 2026-11-23 05:39 | 1     | 10    | 10 / 0 / 0                  | 21 / 0 | none (batch 2026-11-23-23) |
| 2026-11-23 05:42 | 1     | 10    | 10 / 0 / 0                  | 21 / 1 (fixed, re-accepted) | none (batch 2026-11-23-24) |
| 2026-11-23 08:30 | 1     | 10    | 10 / 0 / 0                  | 34 / 4 (fixed, re-accepted) | none (batch 2026-11-23-25) |
| 2026-11-23 08:19 | 1     | 10    | 10 / 0 / 0                  | 37 / 1 (fixed, re-accepted) | none (batch 2026-11-23-26) |
| 2026-11-23 08:23 | 1     | 10    | 10 / 0 / 0                  | 37 / 0 | none (batch 2026-11-23-27) |
| 2026-11-23 08:29 | 1     | 10    | 9 / 0 / 1                   | 40 / 2 (1 fixed and re-accepted, 1 reverted after a second rejection); 1 accepted plan revised and re-accepted | none; 1 skip added (batch 2026-11-23-28) |
| 2026-11-23 08:35 | 1     | 10    | 10 / 0 / 0                  | 32 / 2 (fixed, re-accepted) | none (batch 2026-11-23-29); `npm run test:all` passed via the verifier after batch 2026-11-23-28 (1,203 Jest, 819 Vitest) |
| 2026-11-23 08:41 | 1     | 10    | 10 / 0 / 0                  | 32 / 0 | none (batch 2026-11-23-30) |
| 2026-11-23 08:45 | 1     | 10    | 10 / 0 / 0                  | 38 / 1 (fixed, re-accepted) | none (batch 2026-11-23-31) |
| 2026-11-23 08:49 | 1     | 10    | 10 / 0 / 0                  | 28 / 1 (a spelling slip, fixed) | none (batch 2026-11-23-32) |
| 2026-11-23 08:53 | 1     | 10    | 10 / 0 / 0                  | 31 / 1 (fixed, re-accepted, with one more plan on that page) | none (batch 2026-11-23-33) |
| 2026-11-23 08:58 | 1     | 10    | 10 / 0 / 0                  | 37 / 2 (fixed, re-accepted) | none (batch 2026-11-23-34) |
| 2026-11-23 09:25 | 1     | 10    | 10 / 0 / 0                  | 30 / 1 (fixed, re-accepted) | none (batch 2026-11-23-35) |
| 2026-11-23 09:18 | 1     | 10    | 10 / 0 / 0                  | 28 / 1 (fixed, re-accepted) | none (batch 2026-11-23-36) |
| 2026-11-23 09:22 | 1     | 10    | 10 / 0 / 0                  | 26 / 0 | none (batch 2026-11-23-37) |
| 2026-11-23 09:25 | 1     | 10    | 10 / 0 / 0                  | 36 / 1 (fixed, re-accepted) | none; `npm run test:all` passed (1,203 Jest, 819 Vitest) (batch 2026-11-23-38) |
| 2026-11-23 09:30 | 1     | 10    | 10 / 0 / 0                  | 30 / 2 (fixed, re-accepted) | none (batch 2026-11-23-39) |
| 2026-11-23 09:33 | 1     | 10    | 10 / 0 / 0                  | 37 / 1 (fixed, re-accepted) | none (batch 2026-11-23-40) |
| 2026-11-23 09:38 | 1     | 10    | 10 / 0 / 0                  | 37 / 0 | none (batch 2026-11-23-41) |
| 2026-11-23 09:40 | 1     | 10    | 10 / 0 / 0                  | 39 / 0 | none; `npm run test:all` passed (1,203 Jest, 819 Vitest) (batch 2026-11-23-42) |
| 2026-11-23 09:50 | 1     | 10    | 10 / 0 / 0                  | 33 / 3 (fixed, re-accepted) | none (batch 2026-11-23-43) |
| 2026-11-23 09:53 | 1     | 10    | 10 / 0 / 0                  | 34 / 2 (fixed, re-accepted) | none (batch 2026-11-23-44) |
| 2026-11-23 13:14 | 1     | 10    | 10 / 0 / 0                  | 31 / 0                   | none (batch 2026-11-23-45) |
| 2026-11-23 13:18 | 1     | 10    | 10 / 0 / 0                  | 36 / 1 (fixed, re-accepted) | none (batch 2026-11-23-46) |
| 2026-11-23 13:22 | 1     | 10    | 10 / 0 / 0                  | 30 / 1 (spelling slip fixed, re-accepted) | none (batch 2026-11-23-47); `npm run test:all` passed (1,203 Jest, 819 Vitest, pre-commit hook) |
| 2026-11-23 13:26 | 1     | 10    | 10 / 0 / 0                  | 42 / 0                   | none (batch 2026-11-23-48) |
| 2026-11-29 19:15 | 1     | 10    | 10 / 0 / 0                  | 15 / 2 (fixed, re-accepted) | none (batch 2026-11-29-1) |
| 2026-11-29 19:22 | 1     | 10    | 9 / 0 / 1                   | 26 / 6 (5 fixed and re-accepted; 1 plan reverted to old text) | none; 1 skip added (batch 2026-11-29-2) |
| 2026-11-29 19:26 | 1     | 10    | 10 / 0 / 0                  | 32 / 3 (fixed, re-accepted) | none (batch 2026-11-29-3) |
| 2026-11-29 19:31 | 1     | 10    | 10 / 0 / 0                  | 35 / 2 (fixed, re-accepted) | none (batch 2026-11-29-4); `npm run test:all` passed via the verifier agent (1,203 Jest, 819 Vitest) |
| 2026-11-29 19:35 | 1     | 10    | 10 / 0 / 0                  | 35 / 2 (fixed, re-accepted) | none (batch 2026-11-29-5) |
| 2026-11-29 19:41 | 1     | 10    | 10 / 0 / 0                  | 34 / 4 (fixed, re-accepted) | none (batch 2026-11-29-6) |
| 2026-11-29 19:45 | 1     | 10    | 10 / 0 / 0                  | 27 / 4 (fixed, re-accepted) | none (batch 2026-11-29-7) |
| 2026-11-29 19:49 | 1     | 10    | 9 / 0 / 1                   | 29 / 2 (1 plan rejected twice, reverted to old text) | none; 1 skip added (batch 2026-11-29-8); `npm run test:all` passed via the verifier agent (1,203 Jest, 819 Vitest) |
| 2026-11-29 19:52 | 1     | 10    | 10 / 0 / 0                  | 36 / 3 (fixed, re-accepted) | none (batch 2026-11-29-9) |
| 2026-11-29 19:55 | 1     | 10    | 10 / 0 / 0                  | 32 / 1 (fixed, re-accepted) | none (batch 2026-11-29-10) |
| 2026-11-29 20:15 | 1     | 10    | 10 / 0 / 0                  | 33 / 1 (fixed, re-accepted) | none (batch 2026-11-29-11) |
| 2026-11-29 20:17 | 1     | 10    | 9 / 0 / 1                   | 32 / 3 (2 fixed and re-accepted; 1 plan rejected twice, reverted to old text) | none (batch 2026-11-29-12) |
| 2026-11-29 20:23 | 1     | 10    | 10 / 0 / 0                  | 34 / 1 (fixed, re-accepted) | none (batch 2026-11-29-13) |
| 2026-11-29 20:24 | 1     | 10    | 10 / 0 / 0                  | 27 / 2 (fixed, re-accepted) | none (batch 2026-11-29-14) |
| 2026-11-29 20:25 | 1     | 10    | 10 / 0 / 0                  | 29 / 1 (rejected plan kept its old text, spelling only) | none (batch 2026-11-29-15) |
| 2026-11-29 20:31 | 1     | 10    | 10 / 0 / 0                  | 35 / 1 (fixed, re-accepted) | none (batch 2026-11-29-16) |
| 2026-11-29 20:32 | 1     | 10    | 10 / 0 / 0                  | 34 / 0 | none (batch 2026-11-29-17) |
| 2026-11-29 20:36 | 1     | 10    | 10 / 0 / 0                  | 31 / 1 (fixed, re-accepted) | none (batch 2026-11-29-18) |
| 2026-11-29 20:37 | 1     | 10    | 10 / 0 / 0                  | 33 / 0 | none (batch 2026-11-29-19) |
| 2026-11-29 20:39 | 1     | 10    | 9 / 0 / 1                   | 40 / 6 (4 fixed and re-accepted; 1 plan rejected twice, reverted to old text; the batch commit misstates this as 27 / 6) | none; 1 skip added (batch 2026-11-29-20); `npm run test:all` passed via the verifier agent after batch 2026-11-29-15 (1,203 Jest, 819 Vitest) |
| 2026-11-30 00:12 | 1     | 10    | 10 / 0 / 0                  | 27 / 1 (fixed, re-accepted) | none (batch 2026-11-30-1) |
| 2026-11-30 00:17 | 1     | 10    | 10 / 0 / 0                  | 27 / 0 | none (batch 2026-11-30-2) |
| 2026-11-30 00:22 | 1     | 10    | 10 / 0 / 0                  | 21 / 2 (fixed, re-accepted) | none (batch 2026-11-30-3) |
| 2026-11-30 00:29 | 1     | 10    | 10 / 0 / 0                  | 25 / 1 (fixed, re-accepted) | none (batch 2026-11-30-4); `npm run test:all` passed via the verifier agent (1,203 Jest, 819 Vitest) |
| 2026-11-30 00:34 | 1     | 10    | 10 / 0 / 0                  | 17 / 3 (fixed, re-accepted) | none (batch 2026-11-30-5) |
| 2026-11-30 00:39 | 1     | 10    | 9 / 0 / 1                   | 19 / 2 (1 plan rejected twice, reverted to old text) | none; 1 skip added (batch 2026-11-30-6) |
| 2026-11-30 00:43 | 1     | 10    | 10 / 0 / 0                  | 22 / 1 (fixed, re-accepted) | none (batch 2026-11-30-7) |
| 2026-11-30 00:47 | 1     | 10    | 10 / 0 / 0                  | 18 / 3 (fixed, re-accepted) | none (batch 2026-11-30-8) |
| 2026-11-30 00:50 | 1     | 10    | 10 / 0 / 0                  | 17 / 0 | none (batch 2026-11-30-9); `npm run test:all` passed via the verifier agent after batches 2026-11-30-8 and 9 (1,203 Jest, 819 Vitest) |
| 2026-11-30 00:56 | 1     | 10    | 10 / 0 / 0                  | 22 / 0 | none (batch 2026-11-30-10) |
| 2026-11-30 01:11 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none (batch 2026-11-30-11) |
| 2026-11-30 01:17 | 1     | 10    | 10 / 0 / 0                  | 23 / 1 (fixed, re-accepted) | none (batch 2026-11-30-12) |
| 2026-11-30 01:22 | 1     | 10    | 9 / 0 / 1                   | 21 / 2 (1 plan rejected twice, reverted to old text) | none; 1 skip added (batch 2026-11-30-13) |
| 2026-11-30 01:25 | 1     | 10    | 10 / 0 / 0                  | 17 / 0 | none; 3 skips added (batch 2026-11-30-14) |
| 2026-11-30 01:29 | 1     | 10    | 10 / 0 / 0                  | 18 / 0 | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-14 (1,203 Jest, 819 Vitest) (batch 2026-11-30-15) |
| 2026-11-30 01:33 | 1     | 10    | 10 / 0 / 0                  | 22 / 5 (fixed, re-accepted) | none (batch 2026-11-30-16) |
| 2026-11-30 01:36 | 1     | 10    | 10 / 0 / 0                  | 20 / 0 | none (batch 2026-11-30-17) |
| 2026-11-30 01:40 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none (batch 2026-11-30-18) |
| 2026-11-30 01:43 | 1     | 10    | 10 / 0 / 0                  | 22 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-18 (1,203 Jest, 819 Vitest) (batch 2026-11-30-19) |
| 2026-11-30 01:46 | 1     | 10    | 10 / 0 / 0                  | 20 / 2 (fixed, re-accepted) | none (batch 2026-11-30-20) |
| 2026-11-30 02:14 | 1     | 10    | 10 / 0 / 0                  | 38 / 2 (fixed, re-accepted) | none (batch 2026-11-30-21) |
| 2026-11-30 02:20 | 1     | 10    | 10 / 0 / 0                  | 35 / 4 (fixed, re-accepted) | none (batch 2026-11-30-22) |
| 2026-11-30 02:26 | 1     | 10    | 9 / 0 / 1                  | 37 / 5 (3 fixed and re-accepted; 1 plan rejected twice, reverted to old text) | none (batch 2026-11-30-23) |
| 2026-11-30 02:31 | 1     | 10    | 10 / 0 / 0                  | 35 / 0 | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-23 (1,203 Jest, 819 Vitest) (batch 2026-11-30-24) |
| 2026-11-30 02:36 | 1     | 10    | 10 / 0 / 0                  | 42 / 1 (fixed, re-accepted) | none (batch 2026-11-30-25) |
| 2026-11-30 05:12 | 1     | 10    | 10 / 0 / 0                  | 26 / 2 (1 plan rejected twice, reverted to old text) | none (batch 2026-11-30-26) |
| 2026-11-30 05:17 | 1     | 10    | 10 / 0 / 0                  | 23 / 3 (fixed, re-accepted) | none (batch 2026-11-30-27) |
| 2026-11-30 05:22 | 1     | 10    | 10 / 0 / 0                  | 16 / 3 (fixed, re-accepted) | none (batch 2026-11-30-28) |
| 2026-11-30 05:26 | 1     | 10    | 10 / 0 / 0                  | 22 / 1 (fixed, re-accepted) | none (batch 2026-11-30-29) |
| 2026-11-30 05:30 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-29 (1,203 Jest, 819 Vitest) (batch 2026-11-30-30) |
| 2026-11-30 05:33 | 1     | 10    | 10 / 0 / 0                  | 22 / 0 | none (batch 2026-11-30-31) |
| 2026-11-30 05:37 | 1     | 10    | 10 / 0 / 0                  | 28 / 0 | none (batch 2026-11-30-32) |
| 2026-11-30 05:40 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none (batch 2026-11-30-33) |
| 2026-11-30 05:44 | 1     | 10    | 10 / 0 / 0                  | 22 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-33 (1,203 Jest, 819 Vitest) (batch 2026-11-30-34) |
| 2026-11-30 05:47 | 1     | 10    | 10 / 0 / 0                  | 15 / 3 (fixed, re-accepted) | none (batch 2026-11-30-35) |
| 2026-11-30 06:13 | 1     | 10    | 10 / 0 / 0                  | 28 / 9 (8 fixed and re-accepted; 1 plan rejected twice, old text kept) | none (batch 2026-11-30-36) |
| 2026-11-30 06:18 | 1     | 10    | 9 / 0 / 1                  | 25 / 7 (5 fixed and re-accepted; 2 plans rejected twice, old text kept, needs-research) | none; 1 skip added (batch 2026-11-30-37) |
| 2026-11-30 06:22 | 1     | 10    | 10 / 0 / 0                  | 23 / 1 (fixed, re-accepted) | none (batch 2026-11-30-38) |
| 2026-11-30 06:26 | 1     | 10    | 10 / 0 / 0                  | 25 / 0 | none (batch 2026-11-30-39) |
| 2026-11-30 06:29 | 1     | 10    | 10 / 0 / 0                  | 19 / 0 | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-39 (1,203 Jest, 819 Vitest) (batch 2026-11-30-40) |
| 2026-11-30 06:32 | 1     | 10    | 10 / 0 / 0                  | 20 / 1 (fixed, re-accepted) | none (batch 2026-11-30-41) |
| 2026-11-30 06:36 | 1     | 10    | 10 / 0 / 0                  | 18 / 1 (fixed, re-accepted) | none (batch 2026-11-30-42) |
| 2026-11-30 06:39 | 1     | 10    | 10 / 0 / 0                  | 18 / 1 (fixed, re-accepted) | none (batch 2026-11-30-43) |
| 2026-11-30 06:42 | 1     | 10    | 10 / 0 / 0                  | 19 / 1 (fixed, re-accepted) | none (batch 2026-11-30-44) |
| 2026-11-30 06:46 | 1     | 10    | 9 / 0 / 1                  | 21 / 3 (1 fixed and re-accepted; 1 plan rejected twice, old text kept, needs-research) | none; 1 skip added (batch 2026-11-30-45) |
| 2026-11-30 07:13 | 1     | 10    | 10 / 0 / 0                  | 33 / 0 | none (batch 2026-11-30-46) |
| 2026-11-30 07:18 | 1     | 10    | 10 / 0 / 0                  | 29 / 4 (fixed, re-accepted) | none (batch 2026-11-30-47) |
| 2026-11-30 07:21 | 1     | 10    | 10 / 0 / 0                  | 24 / 1 (fixed, re-accepted) | none (batch 2026-11-30-48) |
| 2026-11-30 07:24 | 1     | 10    | 10 / 0 / 0                  | 21 / 3 (fixed, re-accepted) | none (batch 2026-11-30-49) |
| 2026-11-30 07:28 | 1     | 10    | 8 / 0 / 2                  | 22 / 6 (2 fixed and re-accepted; 2 plans rejected twice, old text kept, needs-research) | none; 2 skips added; `npm run test:all` passed via the verifier agent after batch 2026-11-30-49 (1,203 Jest, 819 Vitest) (batch 2026-11-30-50) |
| 2026-11-30 10:11 | 1     | 10    | 10 / 0 / 0                  | 22 / 0 | none (batch 2026-11-30-51) |
| 2026-11-30 10:17 | 1     | 10    | 9 / 0 / 1                  | 17 / 4 (2 fixed and re-accepted; 1 plan rejected twice, old text kept, needs-research) | none (batch 2026-11-30-52) |
| 2026-11-30 10:21 | 1     | 10    | 10 / 0 / 0                  | 25 / 0 | none (batch 2026-11-30-53) |
| 2026-11-30 10:25 | 1     | 10    | 10 / 0 / 0                  | 25 / 2 (fixed, re-accepted) | none (batch 2026-11-30-54) |
| 2026-11-30 10:28 | 1     | 10    | 10 / 0 / 0                  | 25 / 0 | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-54 (1,203 Jest, 819 Vitest) (batch 2026-11-30-55) |
| 2026-11-30 10:32 | 1     | 10    | 10 / 0 / 0                  | 26 / 1 (fixed, re-accepted) | none (batch 2026-11-30-56) |
| 2026-11-30 10:35 | 1     | 10    | 10 / 0 / 0                  | 21 / 0 | none (batch 2026-11-30-57) |
| 2026-11-30 10:39 | 1     | 10    | 10 / 0 / 0                  | 24 / 2 (fixed, re-accepted) | none (batch 2026-11-30-58) |
| 2026-11-30 10:43 | 1     | 10    | 10 / 0 / 0                  | 24 / 2 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-58 (1,203 Jest, 819 Vitest) (batch 2026-11-30-59) |
| 2026-11-30 10:49 | 1     | 10    | 6 / 0 / 4                  | 18 / 10 (5 fixed and re-accepted; 5 fields rejected twice, old text kept, needs-research) | none; 1 skip added (batch 2026-11-30-60) |
| 2026-11-30 11:14 | 1     | 10    | 10 / 0 / 0                  | 34 / 3 (fixed, re-accepted) | none (batch 2026-11-30-61) |
| 2026-11-30 11:19 | 1     | 10    | 10 / 0 / 0                  | 36 / 0 | none (batch 2026-11-30-62) |
| 2026-11-30 11:24 | 1     | 10    | 10 / 0 / 0                  | 32 / 1 (fixed, re-accepted) | none (batch 2026-11-30-63) |
| 2026-11-30 11:28 | 1     | 10    | 10 / 0 / 0                  | 30 / 0 | none; `npm run test:all` passed via the verifier agent (1,203 Jest, 819 Vitest) (batch 2026-11-30-64) |
| 2026-11-30 11:30 | 1     | 4     | 4 / 0 / 0                   | 13 / 0 | none (batch 2026-11-30-65, the last Phase 1 pages) |
| 2026-11-30 11:37 | 2     | 10    | 7 / 3 / 0                   | 30 / 0 | none (batch 2026-11-30-66) |
| 2026-11-30 11:41 | 2     | 10    | 8 / 1 / 1                   | 21 / 2 (fixed, re-accepted) | none (batch 2026-11-30-67) |
| 2026-11-30 11:45 | 2     | 10    | 5 / 4 / 1                   | 23 / 2 (1 fixed and re-accepted; 1 reverted to old text, needs-research) | none (batch 2026-11-30-68) |
| 2026-11-30 11:47 | 2     | 10    | 5 / 5 / 0                   | 24 / 0 | none (batch 2026-11-30-69) |
| 2026-11-30 11:51 | 2     | 10    | 4 / 6 / 0                   | 23 / 2 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-69 (1,203 Jest, 819 Vitest) (batch 2026-11-30-70) |
| 2026-11-30 12:30 | 2     | 10    | 10 / 0 / 0                  | 18 / 3 (fixed, re-accepted) | none (batch 2026-11-30-71) |
| 2026-11-30 12:45 | 2     | 10    | 8 / 2 / 0                   | 12 / 1 (fixed, re-accepted) | none (batch 2026-11-30-72) |
| 2026-11-30 12:35 | 2     | 10    | 4 / 6 / 0                   | 5 / 0 | none (batch 2026-11-30-73) |
| 2026-11-30 12:45 | 2     | 10    | 6 / 4 / 0                   | 7 / 1 (fixed, re-accepted) | none (batch 2026-11-30-74) |
| 2026-11-30 12:55 | 2     | 10    | 4 / 6 / 0                   | 3 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent after batch 2026-11-30-74 (1,203 Jest, 819 Vitest) (batch 2026-11-30-75) |
| 2026-11-30 13:00 | 2     | 10    | 4 / 6 / 0                   | 5 / 1 (fixed, re-accepted) | none (batch 2026-11-30-76) |
| 2026-11-30 13:05 | 2     | 10    | 8 / 2 / 0                   | 7 / 3 (fixed, re-accepted) | none (batch 2026-11-30-77) |
| 2026-12-06 19:11 | 2     | 10    | 10 (6 / 2 / 2) / 0 / 0      | 16 / 3 (fixed, re-accepted) | none (batch 2026-12-06-1; Phase 2 queue now orders unviewed pages by Lichess popularity) |
| 2026-12-06 19:16 | 1     | 11    | 7 (2 / 2 / 3) / 4 / 0       | 8 / 1 (fixed, re-accepted) | none; 4 skips added (batch 2026-12-06-2, the reopened Phase 1 pages) |
| 2026-12-06 19:19 | 2 + 1 | 13    | 9 (3 / 2 / 4) / 4 / 0       | 13 / 0 | none (batch 2026-12-06-3: 10 Phase 2 pages and 3 Phase 1 follow-ups to batch 2026-12-06-1) |
| 2026-12-06 19:23 | 2     | 10    | 5 (1 / 4 / 0) / 5 / 0       | 7 / 2 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-06-4) |
| 2026-12-06 19:24 | 2     | 10    | 3 (1 / 2 / 0) / 6 / 1       | 3 / 3 (1 fixed and re-accepted; Owen rejected twice, old text kept, needs-research) | none (batch 2026-12-06-5) |
| 2026-12-06 19:28 | 2     | 10    | 6 (3 / 3 / 0) / 4 / 0       | 8 / 3 (fixed, re-accepted) | none (batch 2026-12-06-6) |
| 2026-12-06 19:30 | 2     | 10    | 7 (2 / 5 / 0) / 3 / 0       | 11 / 2 (1 fixed and re-accepted; 1 rewording rejected, first accepted wording kept) | none (batch 2026-12-06-7) |
| 2026-12-06 19:31 | 2     | 10    | 6 (2 / 4 / 0) / 4 / 0       | 7 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-06-8) |
| 2026-12-06 19:34 | 2     | 10    | 3 (0 / 2 / 1) / 7 / 0       | 5 / 0 | none (batch 2026-12-06-10, committed before batch 9 while its review finished) |
| 2026-12-06 19:35 | 2     | 10    | 8 (3 / 4 / 1) / 2 / 0       | 11 / 0 | none (batch 2026-12-06-9) |
| 2026-12-06 20:30 | 2     | 20    | 15 (4 / 11 / 0) / 5 / 0     | 23 / 1 (fixed, re-accepted) | none; 2 skip entries refreshed to the current (British-spelled) plan text (batches 2026-12-06-11 and -12) |
| 2026-12-06 20:40 | 2     | 10    | 6 (2 / 3 / 1) / 4 / 0       | 10 / 0 | none (batch 2026-12-06-13) |
| 2026-12-06 20:55 | 2     | 10    | 8 (3 / 4 / 1) / 2 / 0       | 11 / 0 | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-06-14) |
| 2026-12-06 21:05 | 2     | 10    | 8 (3 / 4 / 1) / 2 / 0       | 11 / 0 | none (batch 2026-12-06-15) |
| 2026-12-06 21:15 | 2     | 10    | 8 (2 / 6 / 0) / 2 / 0       | 10 / 0 | none (batch 2026-12-06-16) |
| 2026-12-06 21:25 | 2     | 10    | 5 (2 / 3 / 0) / 5 / 0       | 10 / 0 | none (batch 2026-12-06-17) |
| 2026-12-06 21:45 | 2     | 20    | 17 (8 / 9 / 0) / 3 / 0      | 22 / 1 (fixed, re-accepted) | none (batches 2026-12-06-18, 11 pages including a follow-up to batch 17, and -19, 9 pages) |
| 2026-12-06 21:55 | 2     | 10    | 6 (2 / 3 / 1) / 4 / 0       | 9 / 0 | none; `npm run test:all` passed via the verifier agent after batch 19 (1,278 Jest, 853 Vitest) (batch 2026-12-06-20) |
| 2026-12-06 21:20 | 2     | 10    | 6 (3 / 2 / 1) / 4 / 0       | 6 / 0 | none (batch 2026-12-06-21) |
| 2026-12-06 21:35 | 1     | 7     | 7 (0 / 2 / 5) / 0 / 0       | 8 / 0 | none; all 9 references reworded (batch 2026-12-06-22) |
| 2026-12-06 21:50 | 2     | 10    | 8 (4 / 4 / 0) / 2 / 0       | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-06-23) |
| 2026-12-06 22:05 | 2     | 10    | 6 (4 / 2 / 0) / 4 / 0       | 6 / 0 (one reviewer note: Nf3 dropped where it blocked f2-f4) | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-06-24) |
| 2026-12-06 22:25 | 2     | 10    | 7 (5 / 2 / 0) / 3 / 0       | 11 / 0 | none (batch 2026-12-06-25) |
| 2026-12-06 22:40 | 2     | 10    | 9 (5 / 4 / 0) / 1 / 0       | 11 / 0 | none (batch 2026-12-06-26) |
| 2026-12-06 22:55 | 2     | 10    | 7 (5 / 1 / 1) / 3 / 0       | 10 / 1 (fixed, re-accepted) | none (batch 2026-12-06-27) |
| 2026-12-06 23:10 | 2     | 10    | 5 (2 / 2 / 1) / 5 / 0       | 7 / 0 | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-06-28) |
| 2026-12-06 23:25 | 2     | 10    | 8 (4 / 4 / 0) / 2 / 0       | 10 / 1 (fixed, re-accepted) | none (batch 2026-12-06-29) |
| 2026-12-06 23:40 | 2     | 10    | 8 (3 / 3 / 2) / 2 / 0       | 10 / 0 | none (batch 2026-12-06-30) |
| 2026-12-06 22:12 | 2     | 10    | 10 (6 / 4 / 0) / 0 / 0      | 28 / 3 (fixed, re-accepted) | none (batch 2026-12-06-31) |
| 2026-12-06 22:16 | 2     | 10    | 10 (4 / 5 / 1) / 0 / 0      | 24 / 1 (fixed, re-accepted) | none (batch 2026-12-06-32) |
| 2026-12-06 22:19 | 2     | 10    | 10 (4 / 4 / 2) / 0 / 0      | 19 / 0 | none (batch 2026-12-06-33) |
| 2026-12-07 00:12 | 1+2   | 10    | 10 (2 / 4 / 4) / 0 / 0      | 17 / 0 | none (batch 2026-12-07-1; 4 Phase 1 pages, 6 Phase 2) |
| 2026-12-07 00:17 | 2     | 10    | 10 (5 / 1 / 4) / 0 / 0      | 15 / 0 | none (batch 2026-12-07-2) |
| 2026-12-07 00:21 | 2     | 10    | 10 (3 / 6 / 1) / 0 / 0      | 13 / 1 (fixed, re-accepted) | none (batch 2026-12-07-3) |
| 2026-12-07 00:24 | 2     | 10    | 10 (2 / 6 / 2) / 0 / 0      | 18 / 0 | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-07-4) |
| 2026-12-07 00:28 | 2     | 10    | 10 (5 / 2 / 3) / 0 / 0      | 17 / 1 (fixed, re-accepted) | none (batch 2026-12-07-5) |
| 2026-12-07 00:30 | 2     | 10    | 10 (5 / 1 / 4) / 0 / 0      | 10 / 1 (fixed, re-accepted) | none; plus 2 spelling follow-ups to batches 2026-12-07-4 and -5 (batch 2026-12-07-6) |
| 2026-12-07 00:33 | 2     | 10    | 10 (4 / 3 / 3) / 0 / 0      | 13 / 0 | none (batch 2026-12-07-7) |
| 2026-12-07 00:37 | 2     | 10    | 10 (2 / 5 / 3) / 0 / 0      | 11 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-07-8) |
| 2026-12-07 00:40 | 2     | 10    | 10 (4 / 3 / 3) / 0 / 0      | 13 / 0 | none (batch 2026-12-07-9) |
| 2026-12-07 00:43 | 2     | 10    | 10 (6 / 2 / 2) / 0 / 0      | 13 / 1 (fixed, re-accepted) | none; plus 1 spelling follow-up to batch 2026-12-07-4 (batch 2026-12-07-10) |
| 2026-12-07 01:09 | 2     | 10    | 10 (5 / 4 / 1)   / 0 / 0      | 16 / 2 (fixed, re-accepted) | none (batch 2026-12-07-11) |
| 2026-12-07 01:12 | 2     | 10    | 10 (3 / 3 / 4)   / 0 / 0      | 11 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-07-12) |
| 2026-12-07 01:16 | 2     | 10    | 10 (4 / 6 / 0)   / 0 / 0      | 22 / 0 | none (batch 2026-12-07-13) |
| 2026-12-07 01:18 | 2     | 10    | 10 (5 / 3 / 2)   / 0 / 0      | 14 / 0 | none (batch 2026-12-07-14) |
| 2026-12-07 01:21 | 2     | 10    | 10 (5 / 2 / 3)   / 0 / 0      | 15 / 0 | none (batch 2026-12-07-15) |
| 2026-12-07 01:25 | 2     | 10    | 10 (5 / 0 / 5)   / 0 / 0      | 11 / 1 (fixed, re-accepted) | none (batch 2026-12-07-16) |
| 2026-12-07 01:28 | 1     | 10    | 10 (0 / 10 / 0)  / 0 / 0      | 12 / 0 | none; Phase 1 reopened by rewrites in batches 2026-12-07-11 to -16, 19 references on 9 pages reworded; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-07-17) |
| 2026-12-07 01:31 | 2     | 10    | 10 (2 / 4 / 4)   / 0 / 0      | 8 / 1 (fixed, re-accepted) | none (batch 2026-12-07-18) |
| 2026-12-07 01:33 | 2     | 10    | 10 (2 / 4 / 4)   / 0 / 0      | 6 / 0 | none (batch 2026-12-07-19) |
| 2026-12-07 01:36 | 2     | 10    | 10 (3 / 3 / 4)   / 0 / 0      | 10 / 0 | none (batch 2026-12-07-20) |
| 2026-12-07 02:09 | 2     | 10    | 10 (7 / 2 / 1)   / 0 / 0      | 21 / 0 | none (batch 2026-12-07-21) |
| 2026-12-07 02:10 | 2     | 10    | 10 (4 / 5 / 1)   / 0 / 0      | 21 / 0 | none (batch 2026-12-07-22) |
| 2026-12-07 02:14 | 2     | 10    | 10 (6 / 2 / 2)   / 0 / 0      | 14 / 3 (fixed, re-accepted) | none (batch 2026-12-07-23) |
| 2026-12-07 02:16 | 2     | 10    | 10 (6 / 1 / 3)   / 0 / 0      | 9 / 2 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier agent (1,278 Jest, 853 Vitest) (batch 2026-12-07-24) |
| 2026-12-07 02:17 | 2     | 10    | 10 (6 / 1 / 3)   / 0 / 0      | 8 / 0 | none; batch 2026-12-07-25 is still under review (batch 2026-12-07-26) |
| 2026-12-07 02:20 | 2     | 10    | 10 (3 / 3 / 4)   / 0 / 0      | 8 / 1 (fixed, re-accepted) | none; committed after batch 2026-12-07-26 (batch 2026-12-07-25) |
| 2026-12-07 02:22 | 2     | 10    | 10 (3 / 4 / 3)   / 0 / 0      | 9 / 2 (fixed, re-accepted) | none (batch 2026-12-07-27) |
| 2026-12-07 02:23 | 2     | 10    | 10 (4 / 3 / 3)   / 0 / 0      | 10 / 0 | none; batch 2026-12-07-28 is still under review (batch 2026-12-07-29) |
| 2026-12-07 02:25 | 2     | 10    | 10 (5 / 4 / 1)   / 0 / 0      | 12 / 1 (fixed, re-accepted) | none; committed after batch 2026-12-07-29 (batch 2026-12-07-28) |
| 2026-12-07 02:25 | 2     | 10    | 10 (4 / 2 / 4)   / 0 / 0      | 7 / 0 | none (batch 2026-12-07-30) |
| 2026-12-07 03:11 | 2     | 10    | 10 (5 / 4 / 1)   / 0 / 0      | 16 / 3 (fixed, re-accepted) | none (batch 2026-12-07-31) |
| 2026-12-07 03:14 | 2     | 10    | 10 (5 / 3 / 2)   / 0 / 0      | 24 / 2 (fixed, re-accepted) | none (batch 2026-12-07-32) |
| 2026-12-07 05:09 | 2     | 10    | 10 (5 / 4 / 1)   / 0 / 0      | 43 / 3 (fixed, re-accepted) | none (batch 2026-12-07-33) |
| 2026-12-07 05:11 | 1     | 6     | 6 (0 / 6 / 0)    / 0 / 0      | 6 / 1 (fixed, re-accepted) | none (batch 2026-12-07-34) |
| 2026-12-07 05:16 | 2     | 10    | 10 (2 / 6 / 2)   / 0 / 0      | 31 / 2 (fixed, re-accepted) | none (batch 2026-12-07-35) |
| 2026-12-07 05:19 | 2     | 10    | 10 (3 / 4 / 3)   / 0 / 0      | 31 / 1 (fixed) | none (batch 2026-12-07-36) |
| 2026-12-07 05:22 | 2     | 10    | 10 (2 / 6 / 2)   / 0 / 0      | 34 / 0 | none; npm run test:all passed via the verifier after batch 2026-12-07-36 (1,278 Jest, 853 Vitest) (batch 2026-12-07-37) |
| 2026-12-07 05:25 | 2     | 10    | 10 (2 / 4 / 4)   / 0 / 0      | 29 / 0 | none (batch 2026-12-07-38) |
| 2026-12-07 05:28 | 2     | 10    | 10 (3 / 4 / 3)   / 0 / 0      | 35 / 0 | none (batch 2026-12-07-39) |
| 2026-12-07 05:31 | 2     | 10    | 9 (4 / 2 / 3)   / 0 / 1      | 31 / 2 (1 fixed, re-accepted; 1 restored) | none (batch 2026-12-07-40) |
| 2026-12-07 05:34 | 2     | 10    | 8 (1 / 6 / 1)   / 2 / 0      | 24 / 0 | none (batch 2026-12-07-41) |
| 2026-12-07 05:37 | 2     | 10    | 10 (2 / 6 / 2)   / 0 / 0      | 27 / 1 (fixed) | none (batch 2026-12-07-42) |
| 2026-12-07 06:11 | 1     | 4     | 4 (0 / 4 / 0)    / 0 / 0      | 4 / 0 | none (batch 2026-12-07-43) |
| 2026-12-07 06:12 | 2     | 10    | 10 (8 / 2 / 0)   / 0 / 0      | 33 / 6 (fixed, re-accepted) | none (batch 2026-12-07-44) |
| 2026-12-07 06:14 | 2     | 10    | 10 (4 / 3 / 3)   / 0 / 0      | 27 / 3 (fixed, re-accepted) | none (batch 2026-12-07-45) |
| 2026-12-07 06:18 | 2     | 12    | 11 (5 / 4 / 2)   / 1 / 0      | 27 / 3 (fixed, re-accepted) | none; includes two spelling follow-ups to 2026-11-30 pages (batch 2026-12-07-46) |
| 2026-12-07 06:20 | 2     | 10    | 10 (5 / 3 / 2)   / 0 / 0      | 30 / 0 | none; npm run test:all passed via the verifier after batch 2026-12-07-46 (1,278 Jest, 853 Vitest) (batch 2026-12-07-47) |
| 2026-12-07 06:24 | 2     | 10    | 10 (4 / 5 / 1)   / 0 / 0      | 30 / 2 (fixed, re-accepted) | none (batch 2026-12-07-48) |
| 2026-12-07 06:27 | 2     | 10    | 9 (2 / 4 / 3)   / 1 / 0      | 27 / 3 (fixed, re-accepted) | none (batch 2026-12-07-49) |
| 2026-12-07 06:29 | 2     | 10    | 10 (5 / 4 / 1)   / 0 / 0      | 30 / 2 (fixed, re-accepted) | none (batch 2026-12-07-50) |
| 2026-12-07 06:29 | 2     | 10    | 10 (5 / 3 / 2)   / 0 / 0      | 37 / 0 | none (batch 2026-12-07-51) |
| 2026-12-07 06:32 | 2     | 10    | 9 (4 / 5 / 0)   / 0 / 1      | 32 / 2 (1 restored) | none; npm run test:all passed via the verifier after batch 2026-12-07-50 (1,278 Jest, 853 Vitest) (batch 2026-12-07-52) |
| 2026-12-07 07:09 | 2     | 10    | 10 (3 / 7 / 0)   / 0 / 0      | 38 / 0 | none (batch 2026-12-07-53) |
| 2026-12-07 07:14 | 2     | 10    | 10 (2 / 7 / 1)   / 0 / 0      | 36 / 1 (rewritten, re-sent with batch 2026-12-07-55) | none (batch 2026-12-07-54) |
| 2026-12-07 07:16 | 2     | 11    | 11 (3 / 7 / 1)   / 0 / 0      | 32 / 2 (fixed, re-accepted) | none; includes the batch 2026-12-07-54 Barnes plan 2 rewrite, accepted (batch 2026-12-07-55) |
| 2026-12-07 07:22 | 2     | 10    | 10 (2 / 7 / 1)   / 0 / 0      | 41 / 1 (old text kept; fix re-sent with batch 2026-12-07-58) | none (batch 2026-12-07-56) |
| 2026-12-07 07:22 | 2     | 10    | 10 (6 / 2 / 2)   / 0 / 0      | 36 / 1 (old text kept; fix re-sent with batch 2026-12-07-59) | none (batch 2026-12-07-57) |
| 2026-12-07 07:23 | 2     | 11    | 10 (3 / 4 / 3)   / 0 / 1      | 27 / 0 | none; includes the batch 2026-12-07-56 Stafford plan 1 fix, accepted (batch 2026-12-07-58) |
| 2026-12-07 07:26 | 2     | 11    | 11 (2 / 4 / 5)   / 0 / 0      | 29 / 1 (old text kept) | none; includes the batch 2026-12-07-57 Greco overview fix, accepted (batch 2026-12-07-59) |
| 2026-12-07 07:28 | 2     | 10    | 10 (2 / 4 / 4)   / 0 / 0      | 25 / 2 (fixed, re-accepted) | none (batch 2026-12-07-60) |
| 2026-12-07 07:31 | 2     | 10    | 10 (2 / 4 / 4)   / 0 / 0      | 30 / 1 (old text kept; fix re-sent with batch 2026-12-07-62) | none; `npm run test:all` passed via the verifier after batch 2026-12-07-60 (1,278 Jest, 853 Vitest) (batch 2026-12-07-61) |
| 2026-12-07 10:35 | 2     | 10    | 10 (6 / 4 / 0)   / 0 / 0      | 32 / 2 (fixed, re-accepted) | none; includes the batch 2026-12-07-61 French 3...Qxd5 overview, accepted (batch 2026-12-07-62) |
| 2026-12-07 10:14 | 2     | 10    | 10 (4 / 5 / 1)   / 0 / 0      | 33 / 0 | none (batch 2026-12-07-63) |
| 2026-12-07 10:18 | 2     | 10    | 10 (0 / 6 / 4)   / 0 / 0      | 31 / 1 (fixed, re-accepted) | none (batch 2026-12-07-64) |
| 2026-12-07 10:21 | 2     | 10    | 10 (2 / 6 / 2)   / 0 / 0      | 32 / 0 | none; `npm run test:all` passed via the verifier after batch 2026-12-07-65 (1,278 Jest, 853 Vitest) (batch 2026-12-07-65) |
| 2026-12-07 10:25 | 2     | 10    | 10 (4 / 4 / 2)   / 0 / 0      | 30 / 1 (fixed, re-accepted) | none (batch 2026-12-07-66) |
| 2026-12-07 10:29 | 2     | 10    | 10 (2 / 4 / 4)   / 0 / 0      | 31 / 2 (fixed, re-accepted) | none (batch 2026-12-07-67) |
| 2026-12-07 10:32 | 2     | 10    | 10 (3 / 5 / 2)   / 0 / 0      | 28 / 0 | none (batch 2026-12-07-68) |
| 2026-12-07 10:36 | 2     | 11    | 11 (1 / 6 / 4)   / 0 / 0      | 25 / 1 (spelling typo, corrected) | none (batch 2026-12-07-69) |
| 2026-12-07 10:39 | 2     | 10    | 10 (1 / 8 / 1)   / 0 / 0      | 34 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier after batch 2026-12-07-69 (1,278 Jest, 853 Vitest) (batch 2026-12-07-70) |
| 2026-12-07 11:12 | 2     | 10    | 10 (5 / 5 / 0)   / 0 / 0      | 36 / 1 (fixed, re-accepted) | none (batch 2026-12-07-71) |
| 2026-12-07 11:16 | 2     | 10    | 10 (4 / 6 / 0)   / 0 / 0      | 25 / 0 | none (batch 2026-12-07-72) |
| 2026-12-07 11:18 | 2     | 10    | 10 (4 / 6 / 0)   / 0 / 0      | 29 / 0 | none (batch 2026-12-07-73) |
| 2026-12-07 11:23 | 2     | 10    | 10 (7 / 2 / 1)   / 0 / 0      | 25 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier after batch 2026-12-07-73 (1,278 Jest, 853 Vitest) (batch 2026-12-07-74) |
| 2026-12-09 11:01 | 2     | 10    | 10 (5 / 4 / 1) / 0 / 0      | 30 / 1 (fixed, re-accepted) | none (batch 2026-12-09-1) |
| 2026-12-09 11:04 | 2     | 10    | 10 (2 / 5 / 3) / 0 / 0      | 29 / 0 | none (batch 2026-12-09-2) |
| 2026-12-09 11:07 | 2     | 10    | 10 (3 / 3 / 4) / 0 / 0      | 27 / 1 (fixed, re-accepted) | none (batch 2026-12-09-3) |
| 2026-12-09 11:10 | 2     | 10    | 10 (3 / 5 / 2) / 0 / 0      | 31 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier after batch 2026-12-09-3 (1,278 Jest, 844 Vitest) (batch 2026-12-09-4) |
| 2026-12-09 11:13 | 2     | 10    | 10 (0 / 9 / 1) / 0 / 0      | 27 / 0 | none (batch 2026-12-09-5) |
| 2026-12-09 11:15 | 2     | 10    | 9 (0 / 4 / 5) / 1 / 0      | 31 / 0 | none (batch 2026-12-09-6) |
| 2026-12-09 11:18 | 2     | 10    | 9 (1 / 4 / 4) / 0 / 1      | 26 / 2 (1 plan restored after a second rejection, needs-research) | none (batch 2026-12-09-7) |
| 2026-12-09 11:20 | 2     | 10    | 10 (2 / 1 / 7) / 0 / 0      | 29 / 0 | none; `npm run test:all` passed via the verifier after batch 2026-12-09-7 (1,278 Jest, 844 Vitest) (batch 2026-12-09-8) |
| 2026-12-09 11:23 | 2     | 10    | 10 (3 / 3 / 4) / 0 / 0      | 34 / 0 | none (batch 2026-12-09-9) |
| 2026-12-09 11:26 | 2     | 10    | 10 (4 / 2 / 4) / 0 / 0      | 29 / 1 (fixed, re-accepted) | none (batch 2026-12-09-10) |
| 2026-12-09 17:02 | 2     | 10    | 10 (4 / 5 / 1) / 0 / 0      | 32 / 1 (fixed, re-accepted) | none (batch 2026-12-09-11) |
| 2026-12-09 17:07 | 1     | 8     | 8 (1 / 0 / 7) / 0 / 0       | 8 / 0 | none; `npm run test:all` passed in the pre-commit hook on batch 2026-12-09-11 (1,278 Jest, 844 Vitest) (batch 2026-12-09-12) |
| 2026-12-09 17:11 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0      |  33 / 0 | none (batch 2026-12-09-13) |
| 2026-12-09 17:13 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0      |  31 / 0 | none (batch 2026-12-09-14) |
| 2026-12-09 17:16 | 2      | 10    | 10 (1 / 6 / 3) / 0 / 0      |  33 / 1 (fixed, re-accepted) | none (batch 2026-12-09-15) |
| 2026-12-09 17:18 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0      |  27 / 1 (fixed, re-accepted) | none (batch 2026-12-09-16) |
| 2026-12-09 17:21 | 2      | 10    | 10 (1 / 3 / 6) / 0 / 0      |  27 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier after batch 2026-12-09-16 (1,278 Jest, 844 Vitest) (batch 2026-12-09-17) |
| 2026-12-09 17:22 | 2      | 10    | 10 (3 / 2 / 5) / 0 / 0      |  25 / 1 (fixed, re-accepted) | none (batch 2026-12-09-18) |
| 2026-12-09 17:25 | 2      | 10    | 10 (4 / 1 / 5) / 0 / 0      |  30 / 0 | none (batch 2026-12-09-19) |
| 2026-12-09 17:27 | 2      | 10    | 10 (0 / 6 / 4) / 0 / 0      |  31 / 1 (fixed, re-accepted) | none (batch 2026-12-09-20) |
| 2026-12-09 17:50 | 2      | 10    | 9 (5 / 3 / 1) / 0 / 1       |  24 / 5 (3 fixed and re-accepted; 1 rejected twice, old text restored) | none (batch 2026-12-09-21) |
| 2026-12-09 18:05 | 1      | 13    | 13 (2 / 6 / 5) / 0 / 0      |  15 / 1 (spelling-pass typo, fixed) | none (batch 2026-12-09-22; Phase 1 reopened by 3 references, all reworded and re-parsed clean) |
| 2026-12-09 18:20 | 2      | 10    | 9 (5 / 1 / 3) / 0 / 1       |  17 / 2 (1 field rejected twice, old text restored) | none (batch 2026-12-09-23) |
| 2026-12-09 18:35 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0      |  11 / 1 (fixed, re-accepted) | none (batch 2026-12-09-24) |
| 2026-12-09 18:55 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0      |  12 / 1 (fixed, re-accepted) | none; `npm run test:all` passed via the verifier after batch 2026-12-09-24 (1,278 Jest, 844 Vitest) (batch 2026-12-09-25) |
| 2026-12-09 19:10 | 1      | 11    | 10 (4 / 2 / 4) / 1 / 0      |  6 / 0 | none (batch 2026-12-09-26; Phase 1 reopened by 1 reference from batch 2026-12-09-25, reworded and re-parsed clean) |
| 2026-12-09 19:25 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0      |  12 / 0 | none (batch 2026-12-09-27) |
| 2026-12-09 19:40 | 2      | 10    | 10 (1 / 4 / 5) / 0 / 0      |  10 / 0 | none (batch 2026-12-09-28) |
| 2026-12-09 19:55 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0      |  14 / 1 (fixed, re-accepted) | none (batch 2026-12-09-29) |
| 2026-12-09 20:05 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0      |  11 / 0 | none (batch 2026-12-09-30) |
| 2026-12-09 23:10 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0      |  34 / 2 (fixed, re-accepted) | none (batch 2026-12-09-31) |
| 2026-12-09 23:13 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0      |  28 / 1 (fixed, re-accepted) | none (batch 2026-12-09-32) |
| 2026-12-09 23:16 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0      |  33 / 0 | none (batch 2026-12-09-33) |
| 2026-12-09 23:19 | 2      | 10    | 9 (4 / 5 / 0) / 0 / 1       |  32 / 0 | none (batch 2026-12-09-34); `npm run test:all` passed in the pre-push hook (1,278 Jest, 844 Vitest) |
| 2026-12-09 23:21 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0      |  29 / 0 | none (batch 2026-12-09-35) |
| 2026-12-09 23:23 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0      |  26 / 0 | none (batch 2026-12-09-36) |
| 2026-12-09 23:26 | 2      | 10    | 10 (1 / 7 / 2) / 0 / 0      |  35 / 0 | none (batch 2026-12-09-37) |
| 2026-12-09 23:29 | 2      | 10    | 9 (2 / 3 / 4) / 0 / 1       |  27 / 1 (fixed, re-accepted) | none (batch 2026-12-09-38) |
| 2026-12-09 23:31 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0      |  26 / 0 | none (batch 2026-12-09-39) |
| 2026-12-09 23:33 | 2      | 10    | 9 (4 / 2 / 3) / 0 / 1       |  27 / 1 (fixed, re-accepted) | none (batch 2026-12-09-40) |
| 2026-12-10 05:25 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0      |  35 / 0 | none (batch 2026-12-10-1); 5 accepted plans reworded so the parser reads them, re-accepted |
| 2026-12-10 05:45 | 2      | 10    | 9 (3 / 5 / 1) / 1 / 0       |  26 / 2 (fixed, re-accepted) | none (batch 2026-12-10-2) |
| 2026-12-10 06:10 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0      |  25 / 3 (fixed, re-accepted) | none (batch 2026-12-10-3) |
| 2026-12-10 06:35 | 2      | 10    | 10 (1 / 6 / 3) / 0 / 0      |  29 / 2 (fixed, re-accepted) | none (batch 2026-12-10-4); `npm run test:all` passed via the verifier (1,278 Jest, 844 Vitest) |
| 2026-12-10 07:00 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0      |  34 / 1 (fixed, re-accepted) | none (batch 2026-12-10-5) |
| 2026-12-10 07:20 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0      |  26 / 1 (fixed, re-accepted) | none (batch 2026-12-10-6) |
| 2026-12-10 07:45 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0      |  28 / 3 (fixed, re-accepted) | none (batch 2026-12-10-7) |
| 2026-12-10 08:15 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0      |  33 / 1 (fixed, re-accepted) | none (batch 2026-12-10-8) |
| 2026-12-10 08:40 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0      |  32 / 1 (fixed, re-accepted) | none (batch 2026-12-10-9) |
| 2026-12-10 09:00 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0      |  23 / 0 | none (batch 2026-12-10-10) |
| 2026-12-10 17:38 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0      |  15 / 0 | none (batch 2026-12-10-11) |
| 2026-12-10 17:43 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0      |  15 / 1 (fixed, re-accepted) | none (batch 2026-12-10-12) |
| 2026-12-10 17:48 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0      |  18 / 1 (fixed, re-accepted) | none (batch 2026-12-10-13) |
| 2026-12-10 17:52 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0      |  11 / 1 (fixed, re-accepted) | none (batch 2026-12-10-14); `npm run test:all` passed (1,278 Jest, 844 Vitest) |
| 2026-12-10 17:57 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0      |  19 / 0 | none (batch 2026-12-10-15) |
| 2026-12-10 17:57 | 1      | 7     | 7 (1 / 0 / 6) / 0 / 0       |  6 / 1 (fixed, re-accepted) | none (batch 2026-12-10-16) |
| 2026-12-10 18:01 | 2      | 10    | 10 (1 / 2 / 7) / 0 / 0      |  4 / 0 | none (batch 2026-12-10-17) |
| 2026-12-10 18:04 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0      |  13 / 1 (fixed, re-accepted) | none (batch 2026-12-10-18) |
| 2026-12-10 18:08 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0      |  14 / 0 | none (batch 2026-12-10-19) |
| 2026-12-10 18:12 | 2      | 10    | 9 (2 / 4 / 3) / 0 / 1       |  11 / 2 (A46 plan rejected twice; old text restored, needs-research) | none (batch 2026-12-10-20); `npm run test:all` passed (1,278 Jest, 844 Vitest) |
| 2026-12-10 18:36 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0      |  35 / 0 | none (batch 2026-12-10-21) |
| 2026-12-10 18:38 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0      |  36 / 1 (fixed, re-accepted) | none (batch 2026-12-10-22) |
| 2026-12-10 18:42 | 2      | 10    | 10 (1 / 6 / 3) / 0 / 0      |  36 / 0 | none (batch 2026-12-10-23) |
| 2026-12-10 18:43 | 2      | 10    | 10 (1 / 7 / 2) / 0 / 0      |  28 / 0 | none (batch 2026-12-10-24) |
| 2026-12-10 18:46 | 1      | 8     | 8 (1 / 1 / 6) / 0 / 0       |  9 / 0 | none (batch 2026-12-10-25); `npm run test:all` passed (1,278 Jest, 844 Vitest) after batch 24 |
| 2026-12-10 18:48 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0      |  29 / 0 | none (batch 2026-12-10-26) |
| 2026-12-10 18:52 | 2      | 10    | 9 (2 / 5 / 2) / 0 / 1       |  33 / 2 (E60 overview and plan 4; fixed, re-accepted) | none (batch 2026-12-10-27) |
| 2026-12-10 18:55 | 2      | 10    | 9 (3 / 2 / 4) / 0 / 1       |  30 / 2 (B08 and B06 plans; fixed, re-accepted) | none (batch 2026-12-10-28) |
| 2026-12-10 18:56 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0      |  29 / 2 (B00 overview, B03 overview; fixed, re-accepted) | none (batch 2026-12-10-29) |
| 2026-12-10 18:57 | 2      | 10    | 10 (1 / 3 / 6) / 0 / 0      |  30 / 0 | none (batch 2026-12-10-30); `npm run test:all` passed (1,278 Jest, 74 Vitest files) after batch 28 |
| 2026-12-10 21:31 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0      |  13 / 2 (D85 plan 3 fixed, re-accepted; D05 plan 4 rewrite rejected, accepted text kept) | none (batch 2026-12-10-31) |
| 2026-12-10 21:35 | 2      | 10    | 9 (3 / 3 / 3) / 0 / 1       |  11 / 2 (C55 plan 1 rejected twice; old text kept, needs-research) | none (batch 2026-12-10-32) |
| 2026-12-10 21:38 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0      |  12 / 1 (C26 plan 4 fixed, re-accepted) | none (batch 2026-12-10-33) |
| 2026-12-10 21:40 | 2      | 10    | 9 (3 / 3 / 3) / 0 / 1       |  13 / 4 (B15 plan 3 and A50 plan 3 fixed, re-accepted; B52 plan 4 rejected twice, old text kept, needs-research) | none (batch 2026-12-10-34); `npm run test:all` passed in the pre-commit hook (1,278 Jest, 844 Vitest) |
| 2026-12-10 21:42 | 2      | 10    | 10 (3 / 0 / 7) / 0 / 0      |  7 / 1 (B06 plan 4 fixed, re-accepted) | none (batch 2026-12-10-35) |
| 2026-12-10 21:44 | 2      | 10    | 10 (4 / 1 / 5) / 0 / 0      |  9 / 0 | none (batch 2026-12-10-36) |
| 2026-12-10 21:46 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0      |  9 / 0 | none (batch 2026-12-10-37) |
| 2026-12-10 21:49 | 2      | 15    | 13 (2 / 3 / 8) / 1 / 1      |  10 / 3 (A06 Westphalia overview fixed, re-accepted; B02 overview rejected twice, old text kept, needs-research) | none (batch 2026-12-10-38, with 5 follow-ups: "seise" restored to "seize" after a spelling-converter slip, 3 from this run and 2 older) |
| 2026-12-10 21:52 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0      |  9 / 1 (A48 plan 3 fixed, re-accepted) | none (batch 2026-12-10-39) |
| 2026-12-10 21:55 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0      |  13 / 1 (B21 2...d5 plan 4 fixed, re-accepted) | none (batch 2026-12-10-40) |
| 2026-12-11 09:33 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0      |  23 / 2 (C55 and B02 plan 2 fixed, re-accepted) | none (batch 2026-12-11-1) |
| 2026-12-11 09:36 | 2      | 10    | 9 (5 / 2 / 2) / 1 / 0       |  12 / 2 (C33 and B01 plan 2 fixed, re-accepted) | none (batch 2026-12-11-2) |
| 2026-12-11 09:36 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0      |  19 / 0 | none (batch 2026-12-11-3) |
| 2026-12-11 09:39 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0      |  14 / 0 | none (batch 2026-12-11-4); `npm run test:all` passed (84 Jest suites, 1,278 tests; 74 Vitest files, 844 tests) |
| 2026-12-11 09:42 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0      |  17 / 0 | none (batch 2026-12-11-5) |
| 2026-12-11 09:43 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0      |  13 / 0 | none (batch 2026-12-11-6) |
| 2026-12-11 09:46 | 2      | 10    | 9 (2 / 5 / 2) / 1 / 0       |  12 / 0 | none (batch 2026-12-11-7) |
| 2026-12-11 09:49 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0      |  14 / 0 | none (batch 2026-12-11-8) |
| 2026-12-11 09:53 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0      |  7 / 1 (C57 plan 3 fixed, re-accepted) | none (batch 2026-12-11-9) |
| 2026-12-11 09:54 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0      |  16 / 1 (D21 plan 4 fixed, re-accepted) | none (batch 2026-12-11-10) |
| 2026-12-11 13:09 | 2      | 10    | 9 (7 / 2 / 0) / 1 / 0       |  29 / 1 (A47 plan 4 fixed, re-accepted) | none (batch 2026-12-11-11) |
| 2026-12-11 13:11 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0      |  28 / 1 (A00 plan 1 fixed, re-accepted) | none (batch 2026-12-11-12) |
| 2026-12-11 13:16 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0      |  25 / 1 (A10 plan 4 fixed, re-accepted) | none (batch 2026-12-11-13) |
| 2026-12-11 13:18 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0      |  28 / 3 (D10 plans 1-2 and E10 plan 4 fixed, re-accepted) | none; `npm run test:all` passed after batch 2026-12-11-16 (84 Jest suites, 1,278 tests; 74 Vitest files) (batch 2026-12-11-14) |
| 2026-12-11 13:20 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0      |  30 / 0 | none (batch 2026-12-11-15) |
| 2026-12-11 13:20 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0      |  25 / 0 | none (batch 2026-12-11-16) |
| 2026-12-11 13:26 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0      |  27 / 0 | none (batch 2026-12-11-18) |
| 2026-12-11 13:27 | 2      | 10    | 10 (1 / 5 / 4) / 0 / 0      |  25 / 1 (A53 plan 3 rejected twice, fixed, re-accepted) | none (batch 2026-12-11-17) |
| 2026-12-11 13:27 | 2      | 10    | 10 (0 / 6 / 4) / 0 / 0      |  27 / 0 | none (batch 2026-12-11-19) |
| 2026-12-11 13:31 | 1      | 20    | 20 (0 / 0 / 20) / 0 / 0     |  20 / 0 | none; 25 references reopened by this run reworded (batch 2026-12-11-20) |
| 2026-12-13 19:14 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0      |  23 / 0 | none (batch 2026-12-13-1) |
| 2026-12-13 19:18 | 2      | 10    | 9 (5 / 2 / 2) / 0 / 1       |  20 / 3 (fixed, re-accepted) | none (batch 2026-12-13-2) |
| 2026-12-13 19:22 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0      |  21 / 3 (fixed, re-accepted) | none (batch 2026-12-13-3) |
| 2026-12-13 19:27 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0      |  20 / 2 (fixed, re-accepted) | none; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-13-4) |
| 2026-12-13 19:31 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0      |  20 / 2 (fixed, re-accepted) | none (batch 2026-12-13-5) |
| 2026-12-13 19:35 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0      |  16 / 1 (fixed, re-accepted) | none (batch 2026-12-13-6) |
| 2026-12-13 19:39 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0      |  17 / 2 (fixed, re-accepted) | none (batch 2026-12-13-7) |
| 2026-12-13 19:42 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0      |  12 / 1 (fixed, re-accepted) | none; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-13-8) |
| 2026-12-13 19:45 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0      |  13 / 1 (fixed, re-accepted) | none (batch 2026-12-13-9) |
| 2026-12-13 19:48 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0      |  17 / 0 | none (batch 2026-12-13-10) |
| 2026-12-13 20:12 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0      |  39 / 1 (fixed, re-accepted; 6 rewordings to clear reopened references re-accepted) | none (batch 2026-12-13-11) |
| 2026-12-13 20:17 | 2      | 10    | 10 (1 / 7 / 2) / 0 / 0      |  29 / 2 (fixed, re-accepted) | none (batch 2026-12-13-12) |
| 2026-12-13 20:18 | 2      | 10    | 10 (0 / 8 / 2) / 0 / 0      |  24 / 5 (spelling slips, fixed) | none (batch 2026-12-13-13) |
| 2026-12-13 20:20 | 2      | 10    | 8 (6 / 1 / 2) / 0 / 2       |  28 / 0 | none; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-13-14) |
| 2026-12-13 20:24 | 2      | 10    | 10 (1 / 5 / 4) / 0 / 0      |  35 / 1 (fixed, re-accepted) | none (batch 2026-12-13-15) |
| 2026-12-13 20:25 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0      |  33 / 0 | none (batch 2026-12-13-16) |
| 2026-12-13 20:27 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0      |  31 / 0 | none (batch 2026-12-13-17) |
| 2026-12-13 20:28 | 2      | 10    | 9 (2 / 2 / 5) / 1 / 0       |  21 / 0 | none (batch 2026-12-13-18) |
| 2026-12-13 20:32 | 2      | 10    | 9 (2 / 6 / 1) / 1 / 0       |  27 / 0 | none; `npm run test:all` passed after batch 18 (1,278 Jest, 844 Vitest) (batch 2026-12-13-19) |
| 2026-12-13 20:33 | 2      | 10    | 9 (0 / 6 / 3) / 1 / 0       |  31 / 1 (fixed, re-accepted) | none (batch 2026-12-13-20) |
| 2026-12-13 21:12 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 37 / 4 (fixed, re-accepted) | none (batch 2026-12-13-21) |
| 2026-12-13 21:16 | 2      | 10    | 10 (5 / 1 / 4) / 0 / 0 | 31 / 1 (fixed, re-accepted) | none (batch 2026-12-13-22) |
| 2026-12-13 21:19 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 29 / 2 (fixed, re-accepted) | none (batch 2026-12-13-23) |
| 2026-12-13 21:22 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 22 / 1 (fixed, re-accepted) | none; `npm run test:all` passed after batch 24 (1,278 Jest, 844 Vitest) (batch 2026-12-13-24) |
| 2026-12-13 21:25 | 2      | 10    | 10 (2 / 2 / 6) / 0 / 0 | 27 / 0 | none (batch 2026-12-13-25) |
| 2026-12-13 21:28 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 31 / 0 | none (batch 2026-12-13-26) |
| 2026-12-13 21:31 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0 | 32 / 1 (fixed, re-accepted) | none (batch 2026-12-13-27) |
| 2026-12-13 21:33 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 35 / 0 | none (batch 2026-12-13-28) |
| 2026-12-14 00:10 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 16 / 1 (fixed, re-accepted) | none (batch 2026-12-14-1) |
| 2026-12-14 00:10 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0 | 8 / 0 | none (batch 2026-12-14-2) |
| 2026-12-14 00:15 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none (batch 2026-12-14-3) |
| 2026-12-14 00:15 | 2      | 10    | 10 (1 / 3 / 6) / 0 / 0 | 5 / 1 (fixed, re-accepted) | none (batch 2026-12-14-4) |
| 2026-12-14 00:15 | 2      | 10    | 10 (6 / 1 / 3) / 0 / 0 | 12 / 0 | none (batch 2026-12-14-5) |
| 2026-12-14 00:15 | 2      | 10    | 9 (0 / 4 / 5) / 1 / 0 | 5 / 0 | none; `npm run test:all` passed after batch 6 (1,278 Jest, 844 Vitest) (batch 2026-12-14-6) |
| 2026-12-14 00:20 | 2      | 10    | 10 (6 / 1 / 3) / 0 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-14-7) |
| 2026-12-14 00:20 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none (batch 2026-12-14-8) |
| 2026-12-14 00:20 | 2      | 10    | 10 (3 / 1 / 6) / 0 / 0 | 5 / 0 | none (batch 2026-12-14-9) |
| 2026-12-14 00:20 | 2      | 10    | 10 (1 / 3 / 6) / 0 / 0 | 4 / 0 | none; `npm run test:all` passed after batch 10 (1,278 Jest, 844 Vitest) (batch 2026-12-14-10) |
| 2026-12-14 01:10 | 1      | 11    | 11 (0 / 1 / 10) / 0 / 0 | 11 / 0 | none; Phase 1 completed again (batch 2026-12-14-11) |
| 2026-12-14 01:16 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 20 / 2 (fixed, re-accepted) | none (batch 2026-12-14-12) |
| 2026-12-14 01:18 | 2      | 10    | 9 (1 / 5 / 3) / 0 / 1 | 16 / 3 (2 fixed and re-accepted; 1 restored, needs-research) | none (batch 2026-12-14-13) |
| 2026-12-14 01:23 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0 | 14 / 2 (fixed, re-accepted) | none; `npm run test:all` passed in the pre-commit hook after batch 14 (1,278 Jest, 844 Vitest) (batch 2026-12-14-14) |
| 2026-12-14 01:26 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 15 / 3 (fixed, re-accepted) | none (batch 2026-12-14-15) |
| 2026-12-14 01:30 | 2      | 10    | 10 (1 / 5 / 4) / 0 / 0 | 12 / 1 (fixed, re-accepted) | none (batch 2026-12-14-16) |
| 2026-12-14 01:32 | 2      | 10    | 9 (4 / 2 / 3) / 1 / 0 | 7 / 1 (fixed, re-accepted) | none (batch 2026-12-14-17) |
| 2026-12-14 01:35 | 2      | 10    | 10 (1 / 4 / 5) / 0 / 0 | 7 / 1 (fixed, re-accepted) | none; `npm run test:all` passed in the pre-commit hook after batch 18 (1,278 Jest, 844 Vitest) (batch 2026-12-14-18) |
| 2026-12-14 01:39 | 2      | 10    | 10 (1 / 8 / 1) / 0 / 0 | 13 / 4 (3 fixed and re-accepted; 1 dropped, old text kept) | none (batch 2026-12-14-19) |
| 2026-12-14 01:41 | 2      | 10    | 9 (2 / 3 / 4) / 1 / 0 | 7 / 1 (fixed, re-accepted) | none (batch 2026-12-14-20) |
| 2026-12-14 02:09 | 2      | 10    | 10 (5 / 0 / 5) / 0 / 0 | 14 / 0 (2 fields reworded for the parser and re-accepted) | none (batch 2026-12-14-21) |
| 2026-12-14 02:11 | 2      | 10    | 9 (3 / 3 / 3) / 1 / 0 | 8 / 1 (fixed, re-accepted) | none (batch 2026-12-14-22) |
| 2026-12-14 02:15 | 2      | 10    | 9 (5 / 4 / 0) / 1 / 0 | 10 / 5 (fixed, re-accepted) | none (batch 2026-12-14-23) |
| 2026-12-14 02:18 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 7 / 0 | none; `npm run test:all` passed after batch 24 (1,278 Jest, 844 Vitest) (batch 2026-12-14-24) |
| 2026-12-14 02:21 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 11 / 0 | none (batch 2026-12-14-25) |
| 2026-12-14 02:23 | 2      | 10    | 10 (1 / 5 / 4) / 0 / 0 | 9 / 2 (both on one plan, fixed twice and re-accepted) | none (batch 2026-12-14-26) |
| 2026-12-14 02:25 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 9 / 0 | none; also a spelling follow-up on 5 pages of batches 24 and 26 (outmaneuver, memorizing, favoring, center) (batch 2026-12-14-27) |
| 2026-12-14 02:28 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none; `npm run test:all` passed after batch 28 (1,278 Jest, 844 Vitest) (batch 2026-12-14-28) |
| 2026-12-14 02:31 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 7 / 1 (fixed, re-accepted) | none (batch 2026-12-14-29) |
| 2026-12-14 02:33 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 8 / 1 (fixed, re-accepted) | none (batch 2026-12-14-30) |
| 2026-12-14 05:11 | 2      | 10    | 10 (8 / 1 / 1) / 0 / 0 | 26 / 1 (fixed, re-accepted; 3 plans reworded for the parser and re-accepted) | none (batch 2026-12-14-31) |
| 2026-12-14 05:15 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 14 / 3 (fixed, re-accepted) | none (batch 2026-12-14-32) |
| 2026-12-14 05:17 | 2      | 10    | 10 (6 / 1 / 3) / 0 / 0 | 17 / 0 | none (batch 2026-12-14-33) |
| 2026-12-14 05:20 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 13 / 2 (fixed, re-accepted) | none (batch 2026-12-14-34) |
| 2026-12-14 05:23 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 12 / 1 (a spelling error, fixed and re-accepted); 2 plans reworded for the parser | none; `npm run test:all` passed after batch 34 (1,278 Jest, 844 Vitest) (batch 2026-12-14-35) |
| 2026-12-14 05:26 | 2      | 10    | 9 (4 / 2 / 3) / 0 / 1 | 14 / 2 (a spelling-converter error, fixed and re-accepted); 2 plans reworded for the parser | none (batch 2026-12-14-36) |
| 2026-12-14 05:29 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 13 / 1 (fixed, re-accepted); 3 plans reworded for the parser | none (batch 2026-12-14-37) |
| 2026-12-14 05:31 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 10 / 0 | none (batch 2026-12-14-38) |
| 2026-12-14 05:34 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0 | 3 / 2 (fixed, re-accepted) | none; `npm run test:all` passed after batch 38 (1,278 Jest, 844 Vitest) (batch 2026-12-14-39) |
| 2026-12-14 05:36 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 12 / 0; 1 plan reworded for the parser | none; every page edited in batches 31 to 40 re-parses with no invalid reference (batch 2026-12-14-40) |
| 2026-12-14 06:09 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0 | 18 / 0; 5 plans then reworded for the parser, 5 / 0 | none (batch 2026-12-14-41) |
| 2026-12-14 06:13 | 2      | 10    | 9 (5 / 3 / 1) / 0 / 1 | 19 / 2; re-review 1 / 1 (1 fixed and re-accepted; 1 restored, needs-research); 6 plans reworded for the parser before review | none (batch 2026-12-14-42) |
| 2026-12-14 06:18 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0 | 16 / 3; re-review 3 / 0 (all fixed and re-accepted); 1 plan reworded for the parser before review | none (batch 2026-12-14-43) |
| 2026-12-14 06:20 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 12 / 2; re-review 2 / 0 (both fixed and re-accepted) | none; `npm run test:all` passed after batch 44 (1,278 Jest, 844 Vitest) (batch 2026-12-14-44) |
| 2026-12-14 06:25 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 14 / 0; 1 plan reworded for the parser before review | none (batch 2026-12-14-45) |
| 2026-12-14 06:28 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0 | 8 / 1; re-review 1 / 0 (fixed and re-accepted); 1 plan reworded for the parser before review | none (batch 2026-12-14-46) |
| 2026-12-14 06:30 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0 | 10 / 0 | none (batch 2026-12-14-47) |
| 2026-12-14 06:34 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 16 / 1; re-review 1 / 0 (fixed and re-accepted) | none; `npm run test:all` passed after batch 48 (1,278 Jest, 844 Vitest) (batch 2026-12-14-48) |
| 2026-12-14 06:39 | 2      | 10    | 10 (0 / 7 / 3) / 0 / 0 | 9 / 2; re-review 2 / 0 (both fixed and re-accepted) | none (batch 2026-12-14-49) |
| 2026-12-14 06:41 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 8 / 1; re-review 1 / 0 (fixed and re-accepted) | none; every page edited in batches 41 to 50 re-parses with no invalid reference (batch 2026-12-14-50) |
| 2026-12-14 07:09 | 2      | 10    | 10 (1 / 7 / 2) / 0 / 0 | 16 / 2; re-review 1 / 0 (1 fixed and re-accepted, 1 plan restored to old text); 1 plan reworded for the parser before review | none (batch 2026-12-14-51) |
| 2026-12-14 07:14 | 2      | 15    | 15 (5 / 4 / 6) / 0 / 0 | 22 / 1; re-review 1 / 0 (fixed and re-accepted); 3 plans reworded for the parser before review | none; 5 follow-ups to batch 51 (spelling left in untouched plans) (batch 2026-12-14-52) |
| 2026-12-14 07:18 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0 | 19 / 0; 1 plan reworded for the parser before review | none (batch 2026-12-14-53) |
| 2026-12-14 07:22 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0 | 10 / 2; re-review 2 / 0 (both fixed and re-accepted); 3 plans reworded for the parser before review | none; `npm run test:all` passed after batch 54 (1,278 Jest, 844 Vitest) (batch 2026-12-14-54) |
| 2026-12-14 10:10 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 35 / 1; re-review 1 / 0 (fixed and re-accepted) | none (batch 2026-12-14-55) |
| 2026-12-14 10:14 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 20 / 1; re-review 1 / 0 (fixed and re-accepted) | none (batch 2026-12-14-56) |
| 2026-12-14 10:18 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 22 / 0 | none (batch 2026-12-14-57) |
| 2026-12-14 10:21 | 2      | 10    | 9 (3 / 3 / 3) / 0 / 1 | 8 / 1 (restored to old text, page marked needs-research) | none (batch 2026-12-14-58) |
| 2026-12-14 10:24 | 2      | 10    | 10 (1 / 6 / 3) / 0 / 0 | 8 / 2; re-review 3 / 0 (page rewritten and re-accepted) | none (batch 2026-12-14-59) |
| 2026-12-14 10:27 | 2      | 10    | 8 (3 / 3 / 2) / 0 / 2 | 10 / 2 (both restored to old text, pages marked needs-research) | none (batch 2026-12-14-60) |
| 2026-12-14 10:30 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 10 / 0 | none (batch 2026-12-14-61) |
| 2026-12-14 10:33 | 2      | 10    | 8 (5 / 0 / 3) / 1 / 1 | 11 / 0 | none; `npm run test:all` passed in the pre-commit hook (1,278 Jest, 844 Vitest) (batch 2026-12-14-62) |
| 2026-12-14 10:35 | 2      | 10    | 8 (2 / 2 / 4) / 1 / 1 | 6 / 0 | none (batch 2026-12-14-63) |
| 2026-12-14 10:37 | 2      | 10    | 9 (2 / 0 / 7) / 0 / 1 | 2 / 1; re-review 1 / 0 (fixed and re-accepted) | none (batch 2026-12-14-64) |
| 2026-12-14 11:10 | 2      | 10    | 9 (4 / 4 / 1) / 0 / 1 | 17 / 3; re-review 2 / 1 (the twice-rejected plan restored, page marked needs-research) | none (batch 2026-12-14-65) |
| 2026-12-14 11:14 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 10 / 0 | none (batch 2026-12-14-66) |
| 2026-12-14 11:19 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 25 / 0 | none (batch 2026-12-14-67) |
| 2026-12-14 11:22 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 12 / 1; re-review 1 / 0 (fixed and re-accepted) | none; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-14-68) |
| 2026-12-14 11:25 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 7 / 1; re-review 1 / 0 (fixed and re-accepted) | none (batch 2026-12-14-69) |
| 2026-12-14 11:29 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 9 / 0 | none (batch 2026-12-14-70) |
| 2026-12-14 11:31 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0 | 12 / 0 | none (batch 2026-12-14-71) |
| 2026-12-14 11:34 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 8 / 0 | none (batch 2026-12-14-72) |
| 2026-12-14 11:37 | 2      | 10    | 10 (5 / 1 / 4) / 0 / 0 | 9 / 2; re-review 2 / 0 (fixed and re-accepted) | none (batch 2026-12-14-73) |
| 2026-12-14 11:40 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 11 / 0 | none; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-14-74) |
| 2026-12-14 12:09 | 2      | 10    | 9 (4 / 4 / 1) / 0 / 1 | 14 / 1 (plan reverted to old text) | none (batch 2026-12-14-75) |
| 2026-12-14 12:12 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 13 / 0 | none (batch 2026-12-14-76) |
| 2026-12-14 12:16 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 12 / 1; re-review 1 / 0 (fixed and re-accepted) | none; also converted three spellings the pass had missed on batch 75 and 77 pages (memorizing, capitalised Neutralize) (batch 2026-12-14-77) |
| 2026-12-14 12:24 | 1      | 7     | 7 (1 / 2 / 4) / 0 / 0 | 6 / 1; re-review 2 / 0 (fixed and re-accepted) | none; rewords the 10 references on 7 pages that batches 75 to 77 reopened, so Phase 1 is complete again; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-14-78) |
| 2026-12-14 12:28 | 2      | 10    | 9 (4 / 4 / 1) / 1 / 0 | 14 / 0 | none (batch 2026-12-14-79) |
| 2026-12-14 12:32 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 18 / 1; re-review 1 / 0 (fixed and re-accepted) | none (batch 2026-12-14-80) |
| 2026-12-14 12:35 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 14 / 0 | none (batch 2026-12-14-81) |
| 2026-12-14 12:39 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 16 / 0 | none; also converted two spellings the pass had missed on batch 79 and 82 pages (prioritizes, materializes); every page edited in the run re-parses with no invalid reference; `npm run test:all` passed (1,278 Jest, 844 Vitest) (batch 2026-12-14-82) |
| 2026-12-14 12:42 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0 | 9 / 1; re-review 1 / 0 (fixed and re-accepted) | none (batch 2026-12-14-83) |
| 2026-12-14 12:45 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0 | 9 / 0 | none; every page edited in the run re-parses with no invalid reference (batch 2026-12-14-84) |
| 2026-12-20 19:13 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 15 / 3; re-review 3 / 0 (fixed and re-accepted) | none (batch 2026-12-20-1) |
| 2026-12-20 19:17 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 18 / 0 | none (batch 2026-12-20-2) |
| 2026-12-20 19:23 | 2 (1)      | 10    | 9 (2 / 5 / 2) / 1 / 0 | 16 / 1; re-review 1 / 0 (fixed and re-accepted); 7 / 0 for plan-reference rewordings | none; the 19:18 refresh found 6 references reopened by batches 1 and 2 (49, 6 after skips); reworded with 2 more from batch 3, and every page edited in the run re-parses with no invalid reference (batch 2026-12-20-3) |
| 2026-12-20 19:27 | 2      | 10    | 10 (2 / 5 / 3) / 0 / 0 | 13 / 1; re-review 1 / 0 (fixed and re-accepted) | none; every page edited in the run re-parses with no invalid reference (batch 2026-12-20-4) |
| 2026-12-20 19:30 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0 | 14 / 2; re-review 2 / 0 (fixed and re-accepted) | none; `npm run test:all` passed after batch 4 (1,294 Jest, 944 Vitest) (batch 2026-12-20-5) |
| 2026-12-20 19:34 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0 | 12 / 2; re-review 2 / 0 (fixed and re-accepted) | none; every page edited in the run re-parses with no invalid reference (batch 2026-12-20-6) |
| 2026-12-20 19:37 | 2      | 10    | 9 (2 / 3 / 4) / 1 / 0 | 12 / 0 | none (batch 2026-12-20-7) |
| 2026-12-20 19:40 | 2      | 10    | 9 (1 / 4 / 4) / 1 / 0 | 8 / 0 | none (batch 2026-12-20-8) |
| 2026-12-20 19:43 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0 | 11 / 0 | none; `npm run test:all` passed after batch 8 (1,294 Jest, 944 Vitest) (batch 2026-12-20-9) |
| 2026-12-20 19:47 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 19 / 0 | none; every page edited in the run re-parses with no invalid reference (batch 2026-12-20-10) |
| 2026-12-20 20:14 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 31 / 3 (fixed, re-accepted) | none (batch 2026-12-20-11) |
| 2026-12-20 20:20 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 29 / 1 (fixed, re-accepted) | none (batch 2026-12-20-12) |
| 2026-12-20 20:24 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 31 / 0 | none (batch 2026-12-20-13) |
| 2026-12-20 20:28 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 31 / 0 | none (batch 2026-12-20-14) |
| 2026-12-20 20:32 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 30 / 0 | none; `npm run test:all` passed after batch 14 (1,294 Jest, 944 Vitest) (batch 2026-12-20-15) |
| 2026-12-20 20:36 | 2      | 10    | 10 (1 / 5 / 4) / 0 / 0 | 27 / 1 (fixed, re-accepted) | none (batch 2026-12-20-16) |
| 2026-12-20 20:41 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0 | 24 / 2 (1 fixed and re-accepted, 1 plan reverted to old text) | none (batch 2026-12-20-17) |
| 2026-12-20 20:45 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 32 / 1 (fixed, re-accepted) | none (batch 2026-12-20-18) |
| 2026-12-20 20:49 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 21 / 2 (fixed, re-accepted) | none; `npm run test:all` passed after batch 18 (1,294 Jest, 944 Vitest) (batch 2026-12-20-19) |
| 2026-12-20 20:54 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 29 / 1 (fixed, re-accepted) | none; every page edited in the run re-parses with no invalid reference (batch 2026-12-20-20) |
| 2026-12-20 21:13 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 30 / 1 (fixed, re-accepted) | none (batch 2026-12-20-21) |
| 2026-12-20 21:16 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 11 / 1 (fixed, re-accepted) | none (batch 2026-12-20-22) |
| 2026-12-20 21:20 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0 | 10 / 1 (fixed, re-accepted) | none (batch 2026-12-20-23) |
| 2026-12-20 21:22 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 9 / 2 (fixed, re-accepted) | none (batch 2026-12-20-24) |
| 2026-12-20 21:25 | 2      | 10    | 9 (5 / 3 / 1) / 1 / 0 | 14 / 0 | none; `npm run test:all` passed after batch 24 (1,294 Jest, 79 Vitest files) (batch 2026-12-20-25) |
| 2026-12-20 21:28 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 11 / 0 | none (batch 2026-12-20-26) |
| 2026-12-20 21:31 | 2      | 10    | 9 (6 / 2 / 1) / 1 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-20-27) |
| 2026-12-20 21:34 | 1      | 16    | 16 (0 / 0 / 16) / 0 / 0 | 19 / 0 | none (batch 2026-12-20-28) |
| 2026-12-20 21:38 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 19 / 1 (fixed, re-accepted) | none (batch 2026-12-20-29) |
| 2026-12-20 21:40 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 13 / 0 | none; `npm run test:all` passed after batch 30 (1,294 Jest, 944 Vitest) (batch 2026-12-20-30) |
| 2026-12-20 22:12 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 20 / 0 | none (batch 2026-12-20-31) |
| 2026-12-20 22:17 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 15 / 3 (fixed, re-accepted) | none (batch 2026-12-20-32) |
| 2026-12-20 22:21 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0 | 15 / 1 (fixed, re-accepted) | none (batch 2026-12-20-33) |
| 2026-12-20 22:24 | 2      | 10    | 9 (5 / 2 / 2) / 0 / 1 | 10 / 2 (fixed, re-accepted) | none (batch 2026-12-20-34) |
| 2026-12-20 22:27 | 2      | 10    | 10 (2 / 6 / 2) / 0 / 0 | 13 / 0 | none; `npm run test:all` passed after batch 34 (1,294 Jest, 944 Vitest) (batch 2026-12-20-35) |
| 2026-12-20 22:30 | 2      | 10    | 10 (1 / 3 / 6) / 0 / 0 | 6 / 0 | none (batch 2026-12-20-36) |
| 2026-12-20 22:33 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0 | 5 / 1 (fixed, re-accepted) | none (batch 2026-12-20-37) |
| 2026-12-20 22:35 | 2      | 10    | 10 (1 / 3 / 6) / 0 / 0 | 8 / 0 | none (batch 2026-12-20-38) |
| 2026-12-20 22:38 | 2      | 10    | 10 (1 / 6 / 3) / 0 / 0 | 12 / 0 | none; `npm run test:all` passed after batch 38 (1,294 Jest, 944 Vitest) (batch 2026-12-20-39) |
| 2026-12-20 22:41 | 2      | 10    | 9 (1 / 5 / 3) / 0 / 1 | 11 / 0 | none (batch 2026-12-20-40) |
| 2026-12-20 23:14 | 2      | 10    | 9 (3 / 6 / 0) / 0 / 1 | 35 / 5 (4 fixed and re-accepted; 1 rejected twice, old text restored) | none (batch 2026-12-20-41) |
| 2026-12-20 23:19 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 36 / 0 | none (batch 2026-12-20-42) |
| 2026-12-20 23:23 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0 | 35 / 2 (fixed, re-accepted) | none (batch 2026-12-20-43) |
| 2026-12-20 23:27 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 33 / 1 (fixed, re-accepted) | none; `npm run test:all` passed after batch 43 (1,294 Jest, 944 Vitest); the batch 44 commit body was left as a placeholder by mistake: errors were a light-squared Bg5 and a Bxf6 "structural damage" claim (Torre), d4-d5 with a pawn already on d5 (Panov), a knight on d6 "supported by c4" (Taimanov 6.Ndb5), long castling in the 6.f4 Scheveningen (batch 2026-12-20-44) |
| 2026-12-20 23:31 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 28 / 2 (fixed, re-accepted) | none (batch 2026-12-20-45) |
| 2026-12-20 23:35 | 2      | 10    | 10 (1 / 7 / 2) / 0 / 0 | 35 / 1 (fixed, re-accepted) | none (batch 2026-12-20-46) |
| 2026-12-20 23:39 | 2      | 10    | 9 (3 / 4 / 2) / 0 / 1 | 25 / 6 (4 fixed and re-accepted; 1 rejected twice, old text restored; 1 reworded twice and re-accepted) | none (batch 2026-12-20-47) |
| 2026-12-20 23:43 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 24 / 4 (all fixed, re-accepted) | none; npm run test:all passed after batch 47 (1,294 Jest, 944 Vitest) (batch 2026-12-20-48) |
| 2026-12-21 03:17 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 18 / 2 (fixed, re-accepted) | none (batch 2026-12-21-1) |
| 2026-12-21 03:20 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 36 / 0 | none (batch 2026-12-21-2) |
| 2026-12-21 03:23 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0 | 30 / 0 | none (batch 2026-12-21-3) |
| 2026-12-21 03:26 | 2      | 10    | 10 (2 / 7 / 1) / 0 / 0 | 27 / 0 | none (batch 2026-12-21-4) |
| 2026-12-21 03:30 | 2      | 10    | 10 (2 / 8 / 0) / 0 / 0 | 30 / 1 (fixed, re-accepted) | none; `npm run test:all` passed after batch 4 (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-5) |
| 2026-12-21 03:32 | 2      | 10    | 10 (1 / 6 / 3) / 0 / 0 | 18 / 0 | none (batch 2026-12-21-6) |
| 2026-12-21 03:35 | 2      | 10    | 10 (1 / 7 / 2) / 0 / 0 | 30 / 2 (fixed, re-accepted) | none (batch 2026-12-21-7) |
| 2026-12-21 03:39 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 31 / 0 | none (batch 2026-12-21-8) |
| 2026-12-21 03:41 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 25 / 0 | none (batch 2026-12-21-9) |
| 2026-12-21 03:43 | 2      | 10    | 10 (3 / 2 / 5) / 0 / 0 | 27 / 2 (fixed, re-accepted) | none; `npm run test:all` passed after batch 8 (1,294 Jest, 944 Vitest) (batch 2026-12-21-10) |
| 2026-12-21 04:15 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 0 (1 plan reworded after a re-parse, re-accepted) | none (batch 2026-12-21-11) |
| 2026-12-21 04:20 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 33 / 1 (fixed, re-accepted) | none (batch 2026-12-21-12) |
| 2026-12-21 04:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 38 / 1 (reworded twice, re-accepted) | none (batch 2026-12-21-13) |
| 2026-12-21 04:30 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 29 / 3 (fixed, re-accepted) | none; `npm run test:all` passed after batch 14 (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-14) |
| 2026-12-21 04:34 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 21 / 2 (fixed, re-accepted) | none (batch 2026-12-21-15) |
| 2026-12-21 04:38 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 30 / 0 | none (batch 2026-12-21-16) |
| 2026-12-21 04:42 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 32 / 0 | none (batch 2026-12-21-17) |
| 2026-12-21 04:46 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 25 / 0 | none; `npm run test:all` passed after batch 18 (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-18) |
| 2026-12-21 04:50 | 2      | 10    | 10 (3 / 6 / 1) / 0 / 0 | 30 / 3 (fixed, re-accepted) | none (batch 2026-12-21-19) |
| 2026-12-21 04:55 | 2      | 10    | 9 (2 / 6 / 1) / 1 / 0 | 21 / 3 (fixed, re-accepted) | none (batch 2026-12-21-20) |
| 2026-12-21 05:14 | 2      | 10    | 8 (5 / 1 / 3) / 0 / 1 | 16 / 3 (2 fixed and re-accepted; 1 plan restored to old text) | none (batch 2026-12-21-21) |
| 2026-12-21 05:18 | 2      | 10    | 9 (5 / 1 / 3) / 0 / 1 | 16 / 0 | none (batch 2026-12-21-22) |
| 2026-12-21 05:21 | 2      | 10    | 9 (5 / 3 / 1) / 0 / 1 | 16 / 2 (fixed, re-accepted) | none (batch 2026-12-21-23) |
| 2026-12-21 05:23 | 2      | 10    | 8 (4 / 1 / 3) / 1 / 1 | 13 / 0 | none (batch 2026-12-21-24) |
| 2026-12-21 08:15 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 20 / 1 (fixed, re-accepted) | none (batch 2026-12-21-25) |
| 2026-12-21 08:21 | 1      | 10    | 10 (0 / 10 / 0) / 0 / 0 | 15 / 0 | none (batch 2026-12-21-26) |
| 2026-12-21 08:22 | 2      | 10    | 9 (6 / 2 / 1) / 1 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-21-27) |
| 2026-12-21 08:26 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-21-28) |
| 2026-12-21 08:29 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 10 / 0 | none; `npm run test:all` passed after batch 28 (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-29) |
| 2026-12-21 08:32 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0 | 9 / 3 (fixed, re-accepted) | none (batch 2026-12-21-30) |
| 2026-12-21 08:34 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 12 / 1 (fixed, re-accepted) | none (batch 2026-12-21-31) |
| 2026-12-21 08:38 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 14 / 3 (fixed, re-accepted) | none (batch 2026-12-21-32) |
| 2026-12-21 08:38 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 12 / 0 | none (batch 2026-12-21-33) |
| 2026-12-21 08:41 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 9 / 0 | none (batch 2026-12-21-34) |
| 2026-12-21 08:57 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none (batch 2026-12-21-35) |
| 2026-12-21 09:03 | 1, 2   | 11    | 11 (7 / 2 / 2) / 0 / 0 | 21 / 0 | none; Phase 1 complete again (batch 2026-12-21-36) |
| 2026-12-21 09:07 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 13 / 0 | none (batch 2026-12-21-37) |
| 2026-12-21 09:10 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 10 / 0 | none (batch 2026-12-21-38) |
| 2026-12-21 09:14 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 11 / 0 | none; `npm run test:all` passed after batch 38 (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-39) |
| 2026-12-21 09:17 | 2      | 10    | 10 (2 / 4 / 4) / 0 / 0 | 9 / 0 | none (batch 2026-12-21-40) |
| 2026-12-21 09:20 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0 | 8 / 0 | none (batch 2026-12-21-41) |
| 2026-12-21 09:23 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 12 / 1 (fixed, re-accepted) | none (batch 2026-12-21-42) |
| 2026-12-21 09:27 | 2      | 10    | 10 (5 / 0 / 5) / 0 / 0 | 15 / 0 | none; `npm run test:all` passed after batch 42 (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-43) |
| 2026-12-21 09:31 | 2      | 10    | 10 (5 / 1 / 4) / 0 / 0 | 8 / 0 | none; `npm run test:all` passed (87 Jest suites, 1,294 tests; 79 Vitest files, 944 tests) (batch 2026-12-21-44) |
| 2026-12-22 16:14 | 2      | 10    | 10 (8 / 0 / 2) / 0 / 0 | 27 / 0 (1 more plan replaced with the reviewer's wording) | none (batch 2026-12-22-1) |
| 2026-12-22 16:19 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 23 / 3 (fixed, re-accepted) | none (batch 2026-12-22-2) |
| 2026-12-22 16:21 | 2      | 10    | 10 (5 / 1 / 4) / 0 / 0 | 11 / 2 (fixed, re-accepted) | none (batch 2026-12-22-3) |
| 2026-12-22 16:22 | 2      | 10    | 9 (2 / 2 / 5) / 1 / 0 | 8 / 0 | none (batch 2026-12-22-6) |
| 2026-12-22 16:23 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0 | 19 / 0 | none (batch 2026-12-22-7) |
| 2026-12-22 16:24 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 15 / 1 (fixed twice, re-accepted) | none (batch 2026-12-22-4) |
| 2026-12-22 16:25 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 13 / 1 (fixed, re-accepted) | none (batch 2026-12-22-5) |
| 2026-12-22 16:27 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 16 / 5 (fixed, 1 of them twice, re-accepted) | none (batch 2026-12-22-8) |
| 2026-12-22 16:28 | 2      | 10    | 10 (7 / 0 / 3) / 0 / 0 | 13 / 1 (fixed, re-accepted) | none (batch 2026-12-22-9) |
| 2026-12-22 16:29 | 2      | 10    | 10 (8 / 1 / 1) / 0 / 0 | 25 / 5 (fixed, re-accepted) | none; both halves of `npm run test:all` passed after this batch (87 Jest suites, 1,313 tests; 80 Vitest files, 950 tests) (batch 2026-12-22-10) |
| 2026-12-22 16:48 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 17 / 0 | none (batch 2026-12-22-11) |
| 2026-12-22 16:48 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 12 / 0 | none (batch 2026-12-22-13) |
| 2026-12-22 16:48 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 20 / 0 | none (batch 2026-12-22-15) |
| 2026-12-22 16:50 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 13 / 1 (fixed, re-accepted) | none (batch 2026-12-22-12) |
| 2026-12-22 16:50 | 2      | 10    | 9 (5 / 4 / 0) / 1 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-22-14) |
| 2026-12-22 16:51 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 18 / 2 (fixed, re-accepted) | none (batch 2026-12-22-16) |
| 2026-12-22 16:51 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none (batch 2026-12-22-17) |
| 2026-12-22 16:51 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 11 / 0 | none (batch 2026-12-22-19) |
| 2026-12-22 16:52 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-22-18) |
| 2026-12-22 16:52 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none (batch 2026-12-22-20) |
| 2026-12-22 18:07 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 29 / 0 | none (batch 2026-12-22-21) |
| 2026-12-22 18:10 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 10 / 0 | none (batch 2026-12-22-25) |
| 2026-12-22 18:11 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 21 / 1 (fixed, re-accepted) | none (batch 2026-12-22-22) |
| 2026-12-22 18:11 | 2      | 10    | 10 (3 / 4 / 3) / 0 / 0 | 19 / 1 (fixed, re-accepted) | none (batch 2026-12-22-23) |
| 2026-12-22 18:12 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 20 / 1 (fixed, re-accepted) | none (batch 2026-12-22-27) |
| 2026-12-22 18:12 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 19 / 0 | none (batch 2026-12-22-30) |
| 2026-12-22 18:14 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 19 / 3 (fixed, 1 of them twice, re-accepted) | none (batch 2026-12-22-24) |
| 2026-12-22 18:14 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 18 / 2 (fixed, re-accepted; 1 of them ends in the reviewer's own wording) | none (batch 2026-12-22-26) |
| 2026-12-22 18:14 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 20 / 2 (fixed, re-accepted) | none (batch 2026-12-22-28) |
| 2026-12-22 18:14 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 21 / 3 (fixed, re-accepted) | none (batch 2026-12-22-29) |
| 2026-12-22 19:46 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 16 / 0 | none (batch 2026-12-22-31) |
| 2026-12-22 19:46 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 26 / 0 | none (batch 2026-12-22-33) |
| 2026-12-22 19:46 | 2      | 10    | 10 (8 / 0 / 2) / 0 / 0 | 11 / 0 | none (batch 2026-12-22-34) |
| 2026-12-22 19:48 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 21 / 2 (fixed, re-accepted) | none (batch 2026-12-22-32) |
| 2026-12-22 19:49 | 2      | 10    | 10 (3 / 3 / 4) / 0 / 0 | 13 / 0 | none (batch 2026-12-22-37) |
| 2026-12-22 19:49 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 13 / 0 | none (batch 2026-12-22-40) |
| 2026-12-22 19:54 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 19 / 2 (fixed, re-accepted) | none (batch 2026-12-22-35) |
| 2026-12-22 19:54 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-22-36) |
| 2026-12-22 19:54 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-22-39) |
| 2026-12-22 19:54 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-22-38) |
| 2026-12-22 20:31 | 2      | 10    | 9 (5 / 3 / 1) / 1 / 0 | 17 / 2 (fixed, re-accepted) | none (batch 2026-12-22-49) |
| 2026-12-22 20:35 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 27 / 3 (fixed, re-accepted) | none (batch 2026-12-22-41) |
| 2026-12-22 20:36 | 2      | 10    | 10 (6 / 1 / 3) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-22-42) |
| 2026-12-22 20:37 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 17 / 1 (fixed, re-accepted) | none (batch 2026-12-22-43) |
| 2026-12-22 20:38 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 20 / 1 (fixed, re-accepted) | none (batch 2026-12-22-44) |
| 2026-12-22 20:39 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 21 / 0 | none (batch 2026-12-22-45) |
| 2026-12-22 20:40 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 17 / 4 (fixed, re-accepted; 1 plan reworded again, ending in the reviewer's own wording) | none (batch 2026-12-22-46) |
| 2026-12-22 20:41 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-22-47) |
| 2026-12-22 20:42 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-22-48) |
| 2026-12-22 20:42 | 2      | 10    | 10 (5 / 0 / 5) / 0 / 0 | 13 / 1 (fixed, re-accepted) | none (batch 2026-12-22-50) |
| 2026-12-22 22:16 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 24 / 2 (fixed, re-accepted) | none (batch 2026-12-22-52) |
| 2026-12-22 22:16 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 19 / 0 | none (batch 2026-12-22-53) |
| 2026-12-22 22:17 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 16 / 0 | none (batch 2026-12-22-54) |
| 2026-12-22 22:17 | 2      | 10    | 10 (6 / 1 / 3) / 0 / 0 | 15 / 0 | none (batch 2026-12-22-55) |
| 2026-12-22 22:17 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 12 / 0 | none (batch 2026-12-22-57) |
| 2026-12-22 22:18 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 13 / 0 | none (batch 2026-12-22-59) |
| 2026-12-22 22:19 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-22-51) |
| 2026-12-22 22:19 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 17 / 2 (fixed, 1 of them ending in the reviewer's own wording) | none (batch 2026-12-22-56) |
| 2026-12-22 22:19 | 2      | 10    | 10 (4 / 2 / 4) / 0 / 0 | 10 / 1 (fixed, re-accepted) | none (batch 2026-12-22-58) |
| 2026-12-22 22:19 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 12 / 2 (fixed, re-accepted) | none (batch 2026-12-22-60) |
| 2026-12-22 23:02 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 17 / 0 | none (batch 2026-12-22-67) |
| 2026-12-22 23:06 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 25 / 2 (fixed, re-accepted) | none (batch 2026-12-22-61) |
| 2026-12-22 23:06 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 19 / 1 (fixed, re-accepted) | none (batch 2026-12-22-62) |
| 2026-12-22 23:07 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 20 / 1 (fixed, re-accepted) | none (batch 2026-12-22-63) |
| 2026-12-22 23:07 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 20 / 0 | none (batch 2026-12-22-65) |
| 2026-12-22 23:07 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 16 / 1 (fixed twice, re-accepted) | none (batch 2026-12-22-68) |
| 2026-12-22 23:07 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 9 / 1 (fixed, re-accepted) | none (batch 2026-12-22-69) |
| 2026-12-22 23:07 | 2      | 10    | 9 (8 / 1 / 0) / 1 / 0 | 21 / 1 (fixed, re-accepted) | none (batch 2026-12-22-64) |
| 2026-12-22 23:07 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 13 / 1 (fixed twice, re-accepted) | none (batch 2026-12-22-66) |
| 2026-12-22 23:07 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 20 / 1 (fixed twice, re-accepted) | none (batch 2026-12-22-70) |
| 2026-12-22 23:22 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 13 / 0 | none (batch 2026-12-22-74) |
| 2026-12-22 23:22 | 2      | 10    | 10 (4 / 0 / 6) / 0 / 0 | 9 / 0 | none (batch 2026-12-22-76) |
| 2026-12-22 23:23 | 2      | 12    | 12 (10 / 1 / 1) / 0 / 0 | 17 / 3 (fixed, re-accepted) | none (batch 2026-12-22-71; 12 follow-ups to batches 61 to 70, reviewed at the same time by two runs) |
| 2026-12-22 23:23 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 23 / 0 | none (batch 2026-12-22-72) |
| 2026-12-22 23:24 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 21 / 1 (fixed, re-accepted) | none (batch 2026-12-22-75) |
| 2026-12-22 23:25 | 2      | 10    | 10 (6 / 0 / 4) / 0 / 0 | 13 / 3 (fixed, re-accepted) | none (batch 2026-12-22-73) |
| 2026-12-22 23:25 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 18 / 0 | none (batch 2026-12-22-77) |
| 2026-12-22 23:25 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-22-78) |
| 2026-12-22 23:39 | 2      | 10    | 10 (2 / 3 / 5) / 0 / 0 | 7 / 1 (fixed, re-accepted) | none (batch 2026-12-22-79) |
| 2026-12-22 23:39 | 2      | 10    | 10 (6 / 1 / 3) / 0 / 0 | 11 / 1 (fixed, re-accepted) | none (batch 2026-12-22-80) |
| 2026-12-23 00:19 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 28 / 0 | none (batch 2026-12-23-1) |
| 2026-12-23 00:19 | 2      | 10    | 10 (8 / 0 / 2) / 0 / 0 | 21 / 1 (fixed, re-accepted) | none (batch 2026-12-23-2) |
| 2026-12-23 00:19 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 23 / 2 (fixed, re-accepted) | none (batch 2026-12-23-3) |
| 2026-12-23 00:20 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 16 / 0 | none (batch 2026-12-23-5) |
| 2026-12-23 00:21 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 20 / 0 | none (batch 2026-12-23-6) |
| 2026-12-23 00:22 | 2      | 10    | 10 (8 / 0 / 2) / 0 / 0 | 18 / 2 (fixed, re-accepted) | none (batch 2026-12-23-4) |
| 2026-12-23 00:22 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 22 / 0 | none (batch 2026-12-23-8) |
| 2026-12-23 00:22 | 2      | 10    | 10 (5 / 0 / 5) / 0 / 0 | 9 / 0 | none (batch 2026-12-23-9) |
| 2026-12-23 00:22 | 2      | 10    | 10 (4 / 3 / 3) / 0 / 0 | 13 / 0 | none (batch 2026-12-23-10) |
| 2026-12-23 00:23 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-23-7) |
| 2026-12-23 01:19 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 22 / 3 (fixed, re-accepted) | none (batch 2026-12-23-11) |
| 2026-12-23 01:19 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 21 / 3 (fixed, re-accepted) | none (batch 2026-12-23-12) |
| 2026-12-23 01:20 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 19 / 1 (fixed, re-accepted) | none (batch 2026-12-23-13) |
| 2026-12-23 01:20 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 14 / 4 (fixed, re-accepted) | none (batch 2026-12-23-14) |
| 2026-12-23 01:20 | 2      | 10    | 10 (6 / 3 / 1) / 0 / 0 | 24 / 1 (fixed, re-accepted) | none (batch 2026-12-23-15) |
| 2026-12-23 01:20 | 2      | 10    | 10 (4 / 4 / 2) / 0 / 0 | 20 / 0 | none (batch 2026-12-23-16) |
| 2026-12-23 01:20 | 2      | 10    | 10 (5 / 4 / 1) / 0 / 0 | 22 / 0 | none (batch 2026-12-23-17) |
| 2026-12-23 01:20 | 2      | 10    | 10 (3 / 5 / 2) / 0 / 0 | 14 / 1 (fixed, re-accepted) | none (batch 2026-12-23-18) |
| 2026-12-23 01:20 | 2      | 10    | 10 (5 / 1 / 4) / 0 / 0 | 11 / 2 (fixed, re-accepted) | none (batch 2026-12-23-19) |
| 2026-12-23 01:20 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-23-20) |
| 2026-12-23 04:16 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-23-21) |
| 2026-12-23 04:16 | 2      | 10    | 10 (5 / 3 / 2) / 0 / 0 | 11 / 1 (fixed, re-accepted) | none (batch 2026-12-23-23) |
| 2026-12-23 04:21 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 13 / 2 (fixed, re-accepted) | none (batch 2026-12-23-22) |
| 2026-12-23 04:21 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-23-24) |
| 2026-12-23 04:21 | 2      | 10    | 10 (7 / 2 / 1) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-23-25) |
| 2026-12-23 04:21 | 2      | 10    | 10 (7 / 1 / 2) / 0 / 0 | 17 / 2 (fixed, re-accepted) | none (batch 2026-12-23-26) |
| 2026-12-23 04:22 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 22 / 0 | none (batch 2026-12-23-28) |
| 2026-12-23 04:23 | 2      | 10    | 10 (5 / 2 / 3) / 0 / 0 | 14 / 2 (fixed, re-accepted) | none (batch 2026-12-23-27) |
| 2026-12-23 04:23 | 2      | 10    | 10 (6 / 2 / 2) / 0 / 0 | 15 / 2 (fixed, re-accepted) | none (batch 2026-12-23-29) |
| 2026-12-23 04:23 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 18 / 1 (fixed, re-accepted) | none (batch 2026-12-23-30) |
| 2026-12-23 08:40 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 1 (fixed, re-accepted) | none (batch 2026-12-23-31) |
| 2026-12-23 08:40 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 30 / 3 (fixed, re-accepted) | none (batch 2026-12-23-32) |
| 2026-12-23 08:40 | 2      | 10    | 10 (8 / 1 / 1) / 0 / 0 | 29 / 0 | none (batch 2026-12-23-33) |
| 2026-12-23 08:46 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 2 (fixed, re-accepted) | none (batch 2026-12-23-36) |
| 2026-12-23 08:46 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 24 / 2 (fixed, re-accepted, one on the third review) | none (batch 2026-12-23-34) |
| 2026-12-23 08:46 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 28 / 2 (fixed, re-accepted) | none (batch 2026-12-23-35) |
| 2026-12-23 08:47 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 25 / 2 (fixed, re-accepted) | none (batch 2026-12-23-40) |
| 2026-12-23 08:47 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 24 / 3 (fixed, re-accepted) | none (batch 2026-12-23-37) |
| 2026-12-23 08:47 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 28 / 0 | none (batch 2026-12-23-38) |
| 2026-12-23 08:51 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 27 / 1 (fixed, re-accepted on the third review) | none (batch 2026-12-23-39) |
| 2026-12-23 23:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 29 / 2 (fixed, re-accepted) | none (batch 2026-12-23-41; its commit message says 61 / 2 by mistake) |
| 2026-12-23 23:28 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 29 / 3 (fixed, re-accepted, one on the third review) | none (batch 2026-12-23-42; its commit message says 31 / 3 by mistake) |
| 2026-12-23 23:28 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 30 / 1 (fixed, re-accepted) | none (batch 2026-12-23-43) |
| 2026-12-23 23:33 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 37 / 5 (fixed, re-accepted, one on the third review) | none (batch 2026-12-23-44) |
| 2026-12-23 23:35 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 29 / 5 (fixed, re-accepted, one on the third review) | none (batch 2026-12-23-45) |
| 2026-12-23 23:36 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 31 / 6 (1 plan kept its old text; the rest fixed and re-accepted, two on the third or fourth review) | none (batch 2026-12-23-46) |
| 2026-12-23 23:37 | 2      | 10    | 10 (2 / 8 / 0) / 0 / 0 | 24 / 4 (fixed, re-accepted, one on the second re-review) | none (batch 2026-12-23-47) |
| 2026-12-23 23:37 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 24 / 2 (fixed, re-accepted) | none (batch 2026-12-23-48) |
| 2026-12-23 23:38 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 5 (fixed, re-accepted) | none (batch 2026-12-23-49) |
| 2026-12-23 23:39 | 2      | 10    | 9 (5 / 4 / 0) / 0 / 1 | 26 / 4 (3 fixed and re-accepted; 1 plan rejected five times and restored to its old text) | none (batch 2026-12-23-50) |
| 2026-12-24 00:23 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 35 / 2 (fixed, re-accepted) | none (batch 2026-12-24-1) |
| 2026-12-24 00:23 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 38 / 1 (fixed, re-accepted) | none (batch 2026-12-24-2) |
| 2026-12-24 00:26 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 29 / 9 (fixed, re-accepted; one took the reviewer's own word) | none (batch 2026-12-24-3) |
| 2026-12-24 00:26 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 32 / 2 (1 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-4) |
| 2026-12-24 00:31 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 30 / 4 (fixed, re-accepted) | none (batch 2026-12-24-7) |
| 2026-12-24 00:31 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 29 / 2 (fixed, re-accepted) | none (batch 2026-12-24-8) |
| 2026-12-24 00:35 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 29 / 3 (fixed, re-accepted) | none (batch 2026-12-24-6) |
| 2026-12-24 00:36 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 30 / 9 (5 fixed and re-accepted, one on the fourth review; 4 plans kept their old text) | none (batch 2026-12-24-5) |
| 2026-12-24 00:46 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 33 / 8 (7 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-9) |
| 2026-12-24 00:46 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 30 / 8 (6 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-10) |
| 2026-12-24 01:20 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 30 / 1 (fixed, re-accepted) | none (batch 2026-12-24-11) |
| 2026-12-24 01:20 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 31 / 2 (fixed, re-accepted) | none (batch 2026-12-24-12) |
| 2026-12-24 01:20 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 30 / 3 (fixed, re-accepted) | none (batch 2026-12-24-13) |
| 2026-12-24 01:20 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 37 / 1 (fixed, re-accepted) | none (batch 2026-12-24-14) |
| 2026-12-24 01:21 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 31 / 3 (fixed, re-accepted) | none (batch 2026-12-24-15) |
| 2026-12-24 01:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 38 / 2 (fixed, re-accepted) | none (batch 2026-12-24-17) |
| 2026-12-24 01:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 3 (fixed, re-accepted) | none (batch 2026-12-24-19) |
| 2026-12-24 01:23 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 34 / 6 (fixed, re-accepted) | none (batch 2026-12-24-20) |
| 2026-12-24 01:23 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 33 / 6 (5 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-16) |
| 2026-12-24 01:38 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 30 / 4 (fixed, re-accepted) | none (batch 2026-12-24-18) |
| 2026-12-24 02:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 35 / 4 (fixed, re-accepted) | none (batch 2026-12-24-29) |
| 2026-12-24 02:24 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 31 / 2 (fixed, re-accepted) | none (batch 2026-12-24-27) |
| 2026-12-24 02:25 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 32 / 4 (fixed, re-accepted; two on the third review) | none (batch 2026-12-24-25) |
| 2026-12-24 02:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 5 (4 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-24) |
| 2026-12-24 02:26 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 37 / 2 (fixed, re-accepted) | none (batch 2026-12-24-28) |
| 2026-12-24 02:28 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 27 / 4 (fixed, re-accepted; one on the third review) | none (batch 2026-12-24-30) |
| 2026-12-24 02:28 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 31 / 7 (fixed, re-accepted; two on the third review, one on the fourth) | none (batch 2026-12-24-26) |
| 2026-12-24 02:29 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 40 / 1 (fixed, re-accepted) | none (batch 2026-12-24-22) |
| 2026-12-24 02:33 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 42 / 3 (2 fixed, re-accepted; 1 plan took the reviewer's own wording after a third rejection) | none (batch 2026-12-24-21) |
| 2026-12-24 02:34 | 2      | 10    | 10 (1 / 9 / 0) / 0 / 0 | 31 / 5 (fixed, re-accepted; one on the third review) | none (batch 2026-12-24-23) |
| 2026-12-24 03:20 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 46 / 3 (fixed, re-accepted) | none (batch 2026-12-24-31) |
| 2026-12-24 03:20 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 46 / 3 (1 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-34) |
| 2026-12-24 03:20 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 47 / 3 (fixed, re-accepted) | none (batch 2026-12-24-35) |
| 2026-12-24 03:23 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 47 / 3 (fixed, re-accepted; one on the third review) | none (batch 2026-12-24-33) |
| 2026-12-24 03:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 46 / 4 (fixed, re-accepted) | none (batch 2026-12-24-32) |
| 2026-12-24 03:25 | 2      | 10    | 10 (1 / 9 / 0) / 0 / 0 | 41 / 7 (fixed, re-accepted) | none (batch 2026-12-24-37) |
| 2026-12-24 03:25 | 2      | 10    | 10 (2 / 8 / 0) / 0 / 0 | 44 / 6 (fixed, re-accepted) | none (batch 2026-12-24-38) |
| 2026-12-24 03:25 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 48 / 2 (fixed, re-accepted) | none (batch 2026-12-24-40) |
| 2026-12-24 03:26 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 45 / 5 (fixed, re-accepted; one on the third review) | none (batch 2026-12-24-36) |
| 2026-12-24 03:30 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 45 / 5 (4 fixed, re-accepted, two of them on the third review; 1 plan kept its old text) | none (batch 2026-12-24-39) |
| 2026-12-24 06:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 36 / 7 (fixed, re-accepted) | none (batch 2026-12-24-41) |
| 2026-12-24 06:24 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 34 / 7 (5 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-42) |
| 2026-12-24 06:24 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 41 / 6 (5 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-43) |
| 2026-12-24 06:24 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 41 / 6 (fixed, re-accepted) | none (batch 2026-12-24-44) |
| 2026-12-24 06:27 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 43 / 4 (3 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-45) |
| 2026-12-24 06:27 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 33 / 7 (5 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-46) |
| 2026-12-24 06:27 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 41 / 1 (took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-47) |
| 2026-12-24 06:29 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 34 / 6 (fixed, re-accepted) | none (batch 2026-12-24-48) |
| 2026-12-24 06:30 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 35 / 6 (5 fixed, re-accepted; 1 overview took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-49) |
| 2026-12-24 06:30 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 38 / 7 (fixed, re-accepted) | none (batch 2026-12-24-50) |
| 2026-12-24 07:20 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 25 / 4 (1 fixed, re-accepted; 1 plan kept its old text; 2 plans took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-51) |
| 2026-12-24 07:20 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 31 / 3 (fixed, re-accepted) | none (batch 2026-12-24-52) |
| 2026-12-24 07:20 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 33 / 2 (fixed, re-accepted) | none (batch 2026-12-24-53) |
| 2026-12-24 07:21 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 20 / 3 (2 fixed, re-accepted; 1 overview took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-54) |
| 2026-12-24 07:22 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 35 / 0 | none (batch 2026-12-24-58) |
| 2026-12-24 07:25 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 23 / 8 (fixed, re-accepted; 2 overviews also took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-55) |
| 2026-12-24 07:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 36 / 3 (fixed, re-accepted) | none (batch 2026-12-24-56) |
| 2026-12-24 07:25 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 32 / 5 (4 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-57) |
| 2026-12-24 07:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 32 / 4 (fixed, re-accepted; 1 overview also took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-59) |
| 2026-12-24 07:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 33 / 3 (fixed, re-accepted; 1 overview also took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-60) |
| 2026-12-24 08:21 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 35 / 4 (fixed, re-accepted) | none (batch 2026-12-24-61) |
| 2026-12-24 08:21 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 33 / 5 (fixed, re-accepted) | none (batch 2026-12-24-64) |
| 2026-12-24 08:23 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 36 / 4 (fixed, re-accepted) | none (batch 2026-12-24-62) |
| 2026-12-24 08:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 39 / 6 (fixed, re-accepted) | none (batch 2026-12-24-63) |
| 2026-12-24 08:23 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 3 (fixed, re-accepted) | none (batch 2026-12-24-65) |
| 2026-12-24 08:24 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 44 / 3 (fixed, re-accepted) | none (batch 2026-12-24-66) |
| 2026-12-24 08:25 | 2      | 10    | 10 (4 / 5 / 1) / 0 / 0 | 34 / 8 (6 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-67) |
| 2026-12-24 08:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 38 / 6 (fixed, re-accepted) | none (batch 2026-12-24-68) |
| 2026-12-24 08:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 30 / 4 (fixed, re-accepted) | none (batch 2026-12-24-69) |
| 2026-12-24 08:25 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 34 / 8 (6 fixed, re-accepted; 1 plan kept its old text; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-70) |
| 2026-12-24 09:43 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 27 / 3 (fixed, re-accepted) | none (batch 2026-12-24-71) |
| 2026-12-24 09:43 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 28 / 4 (fixed, re-accepted) | none (batch 2026-12-24-73) |
| 2026-12-24 09:43 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 23 / 2 (fixed, re-accepted) | none (batch 2026-12-24-74) |
| 2026-12-24 09:47 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 2 (fixed, re-accepted) | none (batch 2026-12-24-72) |
| 2026-12-24 09:47 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 3 (fixed, re-accepted) | none (batch 2026-12-24-75) |
| 2026-12-24 09:48 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 30 / 4 (fixed, re-accepted) | none (batch 2026-12-24-76) |
| 2026-12-24 09:50 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 30 / 3 (fixed, re-accepted) | none (batch 2026-12-24-77) |
| 2026-12-24 09:51 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 29 / 6 (5 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-78) |
| 2026-12-24 09:51 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 29 / 5 (fixed, re-accepted) | none (batch 2026-12-24-80) |
| 2026-12-24 09:53 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 26 / 3 (fixed, re-accepted; 1 further plan, polished after acceptance, was rejected and took the reviewer's own wording) | none (batch 2026-12-24-79) |
| 2026-12-24 10:23 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 29 / 9 (8 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-82) |
| 2026-12-24 10:23 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 24 / 5 (fixed, re-accepted) | none (batch 2026-12-24-84) |
| 2026-12-24 10:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 28 / 8 (7 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-81) |
| 2026-12-24 10:25 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 30 / 3 (fixed, re-accepted) | none (batch 2026-12-24-83) |
| 2026-12-24 10:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 24 / 9 (fixed, re-accepted) | none (batch 2026-12-24-85) |
| 2026-12-24 10:25 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 30 / 3 (fixed, re-accepted) | none (batch 2026-12-24-89) |
| 2026-12-24 10:25 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 31 / 6 (fixed, re-accepted) | none (batch 2026-12-24-90) |
| 2026-12-24 10:27 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 32 / 7 (fixed, re-accepted) | none (batch 2026-12-24-86) |
| 2026-12-24 10:27 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 28 / 5 (fixed, re-accepted) | none (batch 2026-12-24-87) |
| 2026-12-24 10:27 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 35 / 4 (fixed, re-accepted; 1 plan took the reviewer's own wording after a third rejection) | none (batch 2026-12-24-88) |
| 2026-12-24 11:24 | 2      | 10    | 10 (10 / 0 / 0) / 0 / 0 | 31 / 3 (fixed, re-accepted) | none (batch 2026-12-24-93) |
| 2026-12-24 11:24 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 30 / 8 (7 fixed, re-accepted, 1 of them in the reviewer's own wording after a second rejection; 1 plan kept its old text) | none (batch 2026-12-24-94) |
| 2026-12-24 11:25 | 2      | 10    | 10 (10 / 0 / 0) / 0 / 0 | 31 / 11 (10 fixed, re-accepted; 1 overview took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-97) |
| 2026-12-24 11:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 29 / 8 (6 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-99) |
| 2026-12-24 11:25 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 36 / 2 (fixed, re-accepted) | none (batch 2026-12-24-100) |
| 2026-12-24 11:27 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 38 / 3 (2 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-95) |
| 2026-12-24 11:27 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 38 / 4 (fixed, re-accepted; 2 plans took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-96) |
| 2026-12-24 11:27 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 4 (fixed, re-accepted; 1 further plan, rewritten on the reviewer's note, took the reviewer's wording after a rejection) | none (batch 2026-12-24-98) |
| 2026-12-24 11:27 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 30 / 5 (fixed, re-accepted) | none (batch 2026-12-24-91) |
| 2026-12-24 11:28 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 38 / 3 (fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-92) |
| 2026-12-24 12:24 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 5 (fixed, re-accepted) | none (batch 2026-12-24-101) |
| 2026-12-24 12:24 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 33 / 11 (9 fixed, re-accepted; 2 plans kept their old text) | none (batch 2026-12-24-102) |
| 2026-12-24 12:24 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 29 / 6 (fixed, re-accepted) | none (batch 2026-12-24-103) |
| 2026-12-24 12:24 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 33 / 6 (3 fixed, re-accepted; 2 plans kept their old text; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-104) |
| 2026-12-24 12:24 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 28 / 6 (4 fixed, re-accepted; 1 overview and 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-105) |
| 2026-12-24 12:25 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 34 / 10 (8 fixed, re-accepted; 1 plan kept its old text; 1 overview took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-106) |
| 2026-12-24 12:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 38 / 8 (fixed, re-accepted) | none (batch 2026-12-24-107) |
| 2026-12-24 12:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 33 / 9 (8 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-108) |
| 2026-12-24 12:26 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 40 / 7 (6 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection; 1 further plan, rewritten on the reviewer's note, accepted) | none (batch 2026-12-24-109) |
| 2026-12-24 12:26 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 32 / 6 (5 fixed, re-accepted; 1 plan kept its old text) | none (batch 2026-12-24-110) |
| 2026-12-24 13:22 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 5 (4 fixed, re-accepted; 1 plan kept its old text, spelling only) | none (batch 2026-12-24-111) |
| 2026-12-24 15:22 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 7 (6 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-112) |
| 2026-12-24 15:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 4 (fixed, re-accepted) | none (batch 2026-12-24-113) |
| 2026-12-24 15:23 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 27 / 6 (fixed, re-accepted) | none (batch 2026-12-24-114) |
| 2026-12-24 15:27 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 32 / 5 (4 fixed, re-accepted; 1 overview took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-118) |
| 2026-12-24 15:30 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 7 (fixed, re-accepted) | none (batch 2026-12-24-116) |
| 2026-12-24 15:30 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 30 / 14 (12 fixed, re-accepted; 2 plans took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-117) |
| 2026-12-24 15:30 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 31 / 7 (fixed, re-accepted; 1 further plan, rewritten on the reviewer's note, accepted) | none (batch 2026-12-24-115) |
| 2026-12-24 15:32 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 35 / 7 (fixed, re-accepted) | none (batch 2026-12-24-119) |
| 2026-12-24 15:32 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 30 / 5 (fixed, re-accepted) | none (batch 2026-12-24-120) |
| 2026-12-24 15:33 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 30 / 9 (8 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-121) |
| 2026-12-24 16:29 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 29 / 3 (fixed, re-accepted; 1 further plan reworded for the link check, accepted) | none (batch 2026-12-24-122) |
| 2026-12-24 16:29 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 3 (fixed, re-accepted; 2 further plans reworded for the link check, accepted) | none (batch 2026-12-24-123) |
| 2026-12-24 16:29 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 5 (fixed, re-accepted; 5 further plans reworded for the link check, accepted) | none (batch 2026-12-24-124) |
| 2026-12-24 16:29 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 30 / 4 (3 fixed, re-accepted; 1 fixed after a second rejection, re-accepted; 1 further plan took the reviewer's own wording) | none (batch 2026-12-24-125) |
| 2026-12-24 16:29 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 4 (fixed, re-accepted; 4 further plans reworded for the link check, accepted) | none (batch 2026-12-24-126) |
| 2026-12-24 16:30 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 27 / 1 (fixed, re-accepted; 3 further plans reworded for the link check, accepted) | none (batch 2026-12-24-127) |
| 2026-12-24 16:31 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 28 / 4 (2 fixed, re-accepted; 2 plans took the reviewer's own wording after a second rejection; 4 further plans reworded for the link check, 3 accepted) | none (batch 2026-12-24-128) |
| 2026-12-24 16:31 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 27 / 4 (3 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection; 2 further plans reworded for the link check, accepted) | none (batch 2026-12-24-129) |
| 2026-12-24 16:31 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 38 / 3 (fixed, re-accepted; 6 further plans reworded for the link check or on the reviewer's note, accepted) | none (batch 2026-12-24-130) |
| 2026-12-24 16:31 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 32 / 2 (1 fixed, re-accepted; 1 plan took the reviewer's own wording after further rejections; 2 further plans reworded for the link check, accepted) | none (batch 2026-12-24-131) |
| 2026-12-24 17:20 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 28 / 4 (fixed, re-accepted) | none (batch 2026-12-24-132) |
| 2026-12-24 17:20 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 21 / 1 (fixed, re-accepted) | none (batch 2026-12-24-133) |
| 2026-12-24 17:20 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 24 / 4 (fixed, re-accepted) | none (batch 2026-12-24-134) |
| 2026-12-24 17:20 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 26 / 5 (fixed, re-accepted) | none (batch 2026-12-24-135) |
| 2026-12-24 17:22 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 27 / 3 (fixed, re-accepted; 2 further plans sharpened on the reviewer's note, accepted) | none (batch 2026-12-24-136) |
| 2026-12-24 17:22 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 32 / 4 (3 fixed, re-accepted; 1 plan took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-137) |
| 2026-12-24 17:22 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 32 / 7 (fixed, re-accepted) | none (batch 2026-12-24-138) |
| 2026-12-24 17:22 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 34 / 1 (fixed, re-accepted) | none (batch 2026-12-24-139) |
| 2026-12-24 17:25 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 27 / 2 (fixed, re-accepted) | none (batch 2026-12-24-140) |
| 2026-12-24 17:25 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 28 / 9 (6 fixed or restored, re-accepted; 3 took the reviewer's own wording after a second rejection) | none (batch 2026-12-24-141) |
| 2026-12-27 19:22 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 31 / 3 (2 fixed, re-accepted; 1 plan restored to its original text) | none (batch 2026-12-27-2) |
| 2026-12-27 19:25 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 37 / 4 (fixed, re-accepted) | none (batch 2026-12-27-1) |
| 2026-12-27 19:26 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 41 / 1 (fixed, re-accepted) | none (batch 2026-12-27-3) |
| 2026-12-27 19:27 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 35 / 2 (fixed, re-accepted; 6 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-4) |
| 2026-12-27 19:28 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 33 / 4 (fixed, re-accepted) | none (batch 2026-12-27-5) |
| 2026-12-27 19:29 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 28 / 3 (fixed, re-accepted; 1 further plan polished on the reviewer's note, accepted) | none (batch 2026-12-27-7) |
| 2026-12-27 19:30 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 37 / 4 (fixed, re-accepted; 1 further plan polished on the reviewer's note, accepted) | none (batch 2026-12-27-6) |
| 2026-12-27 19:31 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 39 / 7 (fixed, re-accepted; 3 further plans polished on the reviewer's notes, accepted) | none (batch 2026-12-27-8) |
| 2026-12-27 19:32 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 29 / 13 (fixed, re-accepted; 2 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-9) |
| 2026-12-27 19:32 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 28 / 3 (fixed, re-accepted; 1 further plan polished on the reviewer's note, accepted) | none (batch 2026-12-27-10) |
| 2026-12-27 23:18 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 37 / 5 (fixed, 2 of them twice, re-accepted; 3 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-11) |
| 2026-12-27 23:22 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 37 / 6 (fixed, 1 of them twice, re-accepted; 2 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-12) |
| 2026-12-27 23:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 37 / 7 (fixed, re-accepted; 1 further overview polished on the reviewer's note, accepted) | none (batch 2026-12-27-14) |
| 2026-12-27 23:26 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 35 / 6 (fixed, re-accepted; 5 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-15) |
| 2026-12-27 23:28 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 33 / 6 (fixed, 1 of them twice, re-accepted; 3 further overviews and 1 plan polished on the reviewer's notes, accepted) | none (batch 2026-12-27-13) |
| 2026-12-27 23:29 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 7 (fixed, re-accepted; 2 further overviews polished on the reviewer's notes, accepted) | none (batch 2026-12-27-17) |
| 2026-12-27 23:30 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 36 / 5 (fixed, 1 of them twice, re-accepted; 5 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-16) |
| 2026-12-27 23:32 | 2      | 10    | 10 (1 / 9 / 0) / 0 / 0 | 33 / 5 (fixed, 1 of them twice, re-accepted; 3 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-19) |
| 2026-12-27 23:33 | 2      | 10    | 10 (1 / 9 / 0) / 0 / 0 | 28 / 7 (6 fixed and 1 plan restored to its original text, re-accepted; 2 further overviews polished on the reviewer's notes, accepted) | none (batch 2026-12-27-20) |
| 2026-12-27 23:33 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 35 / 9 (fixed, 1 of them twice, re-accepted; 5 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-27-18) |
| 2026-12-28 00:29 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 37 / 7 (fixed, 1 plan restored with British spelling; all re-accepted) | none (batch 2026-12-28-1) |
| 2026-12-28 00:29 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 33 / 2 (fixed, re-accepted) | none (batch 2026-12-28-2) |
| 2026-12-28 00:29 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 26 / 8 (fixed, re-accepted) | none (batch 2026-12-28-3) |
| 2026-12-28 00:29 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 30 / 10 (fixed, re-accepted) | none (batch 2026-12-28-4) |
| 2026-12-28 00:37 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 9 (fixed, re-accepted) | none (batch 2026-12-28-9) |
| 2026-12-28 00:39 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 10 (7 fixed, re-accepted; 3 took the reviewer's own wording after a second rejection) | none (batch 2026-12-28-6) |
| 2026-12-28 00:48 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 33 / 8 (6 fixed, re-accepted; 2 took the reviewer's own wording after a second rejection) | none (batch 2026-12-28-5) |
| 2026-12-28 00:48 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 27 / 11 (fixed, re-accepted) | none (batch 2026-12-28-7) |
| 2026-12-28 00:49 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 35 / 7 (fixed, re-accepted) | none (batch 2026-12-28-8) |
| 2026-12-28 00:49 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 40 / 4 (fixed, re-accepted) | none (batch 2026-12-28-10) |
| 2026-12-28 01:21 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 31 / 5 (fixed, re-accepted; 3 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-11) |
| 2026-12-28 01:22 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 36 / 2 (fixed, re-accepted; 2 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-12) |
| 2026-12-28 04:22 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 44 / 4 (fixed, re-accepted; 2 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-14) |
| 2026-12-28 04:25 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 8 (fixed, re-accepted; 2 took the reviewer's own wording after a second rejection; 2 further fields polished, accepted) | none (batch 2026-12-28-13) |
| 2026-12-28 04:28 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 35 / 9 (fixed, re-accepted; 3 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-15) |
| 2026-12-28 04:30 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 32 / 10 (fixed, 1 of them twice with the reviewer's own wording, 1 plan restored with British spelling; re-accepted; 4 further fields polished, accepted) | none (batch 2026-12-28-16) |
| 2026-12-28 04:32 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 28 / 12 (fixed, 1 of them twice with the reviewer's own wording, 1 plan restored; re-accepted) | none (batch 2026-12-28-17) |
| 2026-12-28 04:33 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 38 / 5 (fixed, 2 of them twice with the reviewer's own wording; re-accepted) | none (batch 2026-12-28-18) |
| 2026-12-28 04:39 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 33 / 13 (12 fixed and 1 plan restored to its original text, re-accepted; 2 further fields polished, accepted) | none (batch 2026-12-28-20) |
| 2026-12-28 04:40 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 27 / 12 (fixed, 1 of them twice with the reviewer's own wording; re-accepted) | none (batch 2026-12-28-19) |
| 2026-12-28 04:45 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 33 / 9 (fixed, 1 of them twice with the reviewer's own wording; re-accepted; 2 further fields polished, accepted) | none (batch 2026-12-28-21) |
| 2026-12-28 04:47 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 32 / 11 (10 fixed, 1 of them twice with the reviewer's own wording, and 1 plan restored; re-accepted; 1 further field polished, accepted) | none (batch 2026-12-28-22) |
| 2026-12-28 05:26 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 6 (fixed, re-accepted; 6 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-27) |
| 2026-12-28 05:27 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 29 / 7 (fixed, re-accepted, 1 of them twice with the reviewer's own wording; 4 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-28) |
| 2026-12-28 05:27 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 34 / 7 (6 fixed, 1 of them twice with the reviewer's own wording, and 1 plan restored with British spelling; re-accepted; 4 further fields polished, accepted) | none (batch 2026-12-28-23) |
| 2026-12-28 05:27 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 27 / 3 (1 fixed and 2 plans restored with British spelling, re-accepted; 4 further fields polished, 1 of them twice with the reviewer's own wording) | none (batch 2026-12-28-24) |
| 2026-12-28 05:31 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 26 / 6 (fixed, re-accepted; 4 further fields polished on the reviewer's notes, 1 of them twice with the reviewer's own wording) | none (batch 2026-12-28-25) |
| 2026-12-28 05:31 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 26 / 2 (fixed, re-accepted; 6 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-26) |
| 2026-12-28 05:31 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 21 / 5 (fixed, re-accepted; 4 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-29) |
| 2026-12-28 05:31 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 25 / 2 (fixed, re-accepted; 4 further fields polished on the reviewer's notes, accepted) | none (batch 2026-12-28-32) |
| 2026-12-28 05:33 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 29 / 7 (fixed, re-accepted, 2 of them twice with the reviewer's own wording; 5 further fields polished, 1 of them twice with the reviewer's own wording) | none (batch 2026-12-28-30) |
| 2026-12-28 05:33 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 30 / 5 (fixed, re-accepted, 1 of them twice with the reviewer's own wording; 5 further fields polished on the reviewer's notes, accepted; includes a follow-up to one batch-23 plan) | none (batch 2026-12-28-31) |
| 2026-12-28 06:29 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 34 / 6 (fixed, re-accepted) | none (batch 2026-12-28-33) |
| 2026-12-28 06:31 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 6 (fixed, re-accepted) | none (batch 2026-12-28-37) |
| 2026-12-28 06:31 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 33 / 10 (fixed, re-accepted, 1 of them twice with the reviewer's own wording) | none (batch 2026-12-28-39) |
| 2026-12-28 06:31 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 8 (7 fixed, 2 of them twice, and 1 plan restored with British spelling; re-accepted) | none (batch 2026-12-28-36) |
| 2026-12-28 06:32 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 30 / 9 (fixed, re-accepted, 1 of them twice with the reviewer's own wording) | none (batch 2026-12-28-41) |
| 2026-12-28 06:32 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 30 / 7 (fixed, re-accepted) | none (batch 2026-12-28-42) |
| 2026-12-28 06:34 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 35 / 7 (fixed, re-accepted, 1 of them twice) | none (batch 2026-12-28-34) |
| 2026-12-28 06:34 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 30 / 9 (7 fixed, 2 of them twice with the reviewer's own wording in essence, and 2 plans restored with British spelling; re-accepted) | none (batch 2026-12-28-35) |
| 2026-12-28 06:34 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 5 (fixed, re-accepted, 1 of them twice with the reviewer's own wording in essence) | none (batch 2026-12-28-38) |
| 2026-12-28 06:37 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 30 / 9 (fixed, 4 of them twice and 1 of those a third time with the reviewer's own wording; re-accepted) | none (batch 2026-12-28-40) |
| 2026-12-28 07:21 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 40 / 4 (2 fixed, re-accepted; 2 plans restored) | none (batch 2026-12-28-43) |
| 2026-12-28 07:21 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 33 / 7 (5 fixed, re-accepted; 2 plans restored) | none (batch 2026-12-28-44) |
| 2026-12-28 07:23 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 37 / 5 (fixed, re-accepted) | none (batch 2026-12-28-45) |
| 2026-12-28 07:23 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 2 (fixed, re-accepted) | none (batch 2026-12-28-46) |
| 2026-12-28 07:26 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 39 / 5 (fixed, re-accepted) | none (batch 2026-12-28-47) |
| 2026-12-28 07:26 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 33 / 7 (5 fixed, re-accepted; 2 plans restored) | none (batch 2026-12-28-48) |
| 2026-12-28 07:27 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 36 / 6 (4 fixed, re-accepted; 2 plans restored) | none (batch 2026-12-28-49) |
| 2026-12-28 07:27 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 36 / 3 (2 fixed, re-accepted; 1 plan restored) | none (batch 2026-12-28-50) |
| 2026-12-28 07:28 | 2      | 10    | 10 (1 / 9 / 0) / 0 / 0 | 38 / 6 (5 fixed, re-accepted; 1 plan restored) | none (batch 2026-12-28-52) |
| 2026-12-28 07:29 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 38 / 4 (fixed, re-accepted) | none (batch 2026-12-28-51) |
| 2026-12-28 09:19 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 31 / 9 (7 fixed with the reviewer's own wording; 2 plans restored, 1 with British spelling) | none (batch 2026-12-28-56) |
| 2026-12-28 09:24 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 9 (fixed with the reviewer's own wording) | none (batch 2026-12-28-60) |
| 2026-12-28 09:26 | 2      | 10    | 10 (9 / 1 / 0) / 0 / 0 | 29 / 10 (fixed with the reviewer's own wording) | none (batch 2026-12-28-62) |
| 2026-12-28 09:27 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 39 / 5 (fixed with the reviewer's own wording) | none (batch 2026-12-28-55) |
| 2026-12-28 09:29 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 36 / 5 (4 fixed with the reviewer's own wording; 1 plan restored with British spelling) | none (batch 2026-12-28-57) |
| 2026-12-28 09:33 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 41 / 3 (fixed with the reviewer's own wording) | none (batch 2026-12-28-53) |
| 2026-12-28 09:35 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 40 / 8 (7 fixed with the reviewer's own wording; 1 plan restored with British spelling) | none (batch 2026-12-28-58) |
| 2026-12-28 09:36 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 38 / 6 (fixed with the reviewer's own wording) | none (batch 2026-12-28-59) |
| 2026-12-28 09:39 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 11 (fixed with the reviewer's own wording) | none (batch 2026-12-28-54) |
| 2026-12-28 09:41 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 33 / 6 (fixed with the reviewer's own wording) | none (batch 2026-12-28-61) |
| 2026-12-28 10:20 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 22 / 7 (fixed, re-accepted) | none (batch 2026-12-28-64) |
| 2026-12-28 10:24 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 26 / 7 (fixed, re-accepted, 1 of them with the reviewer's own wording after a second rejection) | none (batch 2026-12-28-63) |
| 2026-12-28 10:25 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 24 / 7 (fixed, re-accepted) | none (batch 2026-12-28-65) |
| 2026-12-28 10:26 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 21 / 2 (fixed, re-accepted; 1 unchanged plan also corrected on the reviewer's note) | none (batch 2026-12-28-67) |
| 2026-12-28 10:30 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 23 / 5 (fixed, 2 of them again after a second rejection, 1 of those with the reviewer's own wording after a third) | none (batch 2026-12-28-66) |
| 2026-12-28 10:31 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 19 / 5 (fixed, 1 of them with the reviewer's own wording after a second rejection; 1 unchanged plan also corrected on the reviewer's note) | none (batch 2026-12-28-68) |
| 2026-12-28 10:32 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 25 / 4 (fixed, 1 of them with the reviewer's own wording after a second rejection) | none (batch 2026-12-28-69) |
| 2026-12-28 10:33 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 23 / 2 (fixed, re-accepted) | none (batch 2026-12-28-70) |
| 2026-12-28 10:34 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 24 / 5 (fixed, 1 of them with the reviewer's own wording after a second rejection; 1 unchanged plan also corrected on the reviewer's note) | none (batch 2026-12-28-71) |
| 2026-12-28 10:35 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 23 / 2 (fixed, re-accepted; 1 unchanged plan also corrected on the reviewer's note) | none (batch 2026-12-28-72) |
| 2026-12-28 11:18 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 34 / 2 (fixed, re-accepted) | none (batch 2026-12-28-73) |
| 2026-12-28 11:21 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 4 (fixed, re-accepted) | none (batch 2026-12-28-74) |
| 2026-12-28 11:24 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 32 / 7 (fixed, re-accepted; 1 of them with the reviewer's own wording) | none (batch 2026-12-28-75) |
| 2026-12-28 11:26 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 36 / 5 (fixed, re-accepted; 1 of them with the reviewer's own wording) | none (batch 2026-12-28-76) |
| 2026-12-28 11:27 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 32 / 8 (fixed, re-accepted; 2 of them with the reviewer's own wording. Also rewords 1 batch 76 plan whose reference did not parse) | none (batch 2026-12-28-77) |
| 2026-12-28 11:28 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 37 / 3 (fixed, re-accepted; 1 of them with the reviewer's own wording) | none (batch 2026-12-28-78) |
| 2026-12-28 11:31 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 38 / 7 (fixed, re-accepted) | none (batch 2026-12-28-79) |
| 2026-12-28 11:33 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 34 / 6 (fixed, re-accepted; 1 of them with the reviewer's own wording after a second rejection) | none (batch 2026-12-28-81) |
| 2026-12-28 11:34 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 36 / 5 (fixed, re-accepted; 1 of them with the reviewer's own wording after a second rejection) | none (batch 2026-12-28-80) |
| 2026-12-28 11:35 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 34 / 6 (fixed, re-accepted) | none (batch 2026-12-28-82) |
| 2026-12-28 12:23 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 28 / 7 (fixed with the reviewer's own wording) | none (batch 2026-12-28-83) |
| 2026-12-28 12:23 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 35 / 2 (fixed with the reviewer's own wording) | none (batch 2026-12-28-84) |
| 2026-12-28 12:23 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 30 / 8 (6 fixed with the reviewer's own wording; 2 plans restored, 1 with British spelling) | none (batch 2026-12-28-85) |
| 2026-12-28 12:30 | 2      | 10    | 10 (4 / 6 / 0) / 0 / 0 | 24 / 6 (fixed with the reviewer's own wording) | none (batch 2026-12-28-86) |
| 2026-12-28 12:30 | 2      | 10    | 10 (3 / 7 / 0) / 0 / 0 | 28 / 5 (fixed with the reviewer's own wording) | none (batch 2026-12-28-87) |
| 2026-12-28 12:30 | 2      | 10    | 10 (8 / 2 / 0) / 0 / 0 | 22 / 8 (fixed with the reviewer's own wording) | none (batch 2026-12-28-88) |
| 2026-12-28 12:31 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 35 / 6 (fixed with the reviewer's own wording) | none (batch 2026-12-28-89) |
| 2026-12-28 12:32 | 2      | 10    | 10 (7 / 3 / 0) / 0 / 0 | 31 / 8 (fixed with the reviewer's own wording; 1 more plan also adjusted on the reviewer's note) | none (batch 2026-12-28-90) |
| 2026-12-28 12:35 | 2      | 10    | 10 (5 / 5 / 0) / 0 / 0 | 27 / 8 (fixed with the reviewer's own wording, 3 lightly adjusted so the plans diagram can read them) | none (batch 2026-12-28-92) |
| 2026-12-28 12:37 | 2      | 10    | 10 (6 / 4 / 0) / 0 / 0 | 28 / 6 (fixed with the reviewer's own wording, 2 lightly adjusted so the plans diagram can read them; 2 more fields adjusted on the reviewer's notes) | none (batch 2026-12-28-91) |
