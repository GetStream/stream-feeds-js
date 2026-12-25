# Changelog

This file was generated using [@jscutlery/semver](https://github.com/jscutlery/semver).

## [2.13.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.12.1...@stream-io/feeds-client-2.13.0) (2026-12-24)


### Features

* Add visible_activity_count to feed responses and getFeedCounts ([#340](https://github.com/GetStream/stream-feeds-js/issues/340)) ([33a3611](https://github.com/GetStream/stream-feeds-js/commit/33a3611970075687878d99f20029ba5e2c846552))

## [2.12.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.12.0...@stream-io/feeds-client-2.12.1) (2026-12-16)


### Bug Fixes

* add npm descriptions, keywords and homepage to the packages ([#334](https://github.com/GetStream/stream-feeds-js/issues/334)) ([f2d4933](https://github.com/GetStream/stream-feeds-js/commit/f2d4933129d28bbaa02fde5a9804693ec0a111cd))

## [2.12.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.11.0...@stream-io/feeds-client-2.12.0) (2026-12-14)


### Features

* Add skip_feed_creation to getOrCreate ([#333](https://github.com/GetStream/stream-feeds-js/issues/333)) ([e26d5d5](https://github.com/GetStream/stream-feeds-js/commit/e26d5d5b0d9d15241aaa4b37d772b0056be13080))


### Bug Fixes

* **feeds-client:** accept delete_notification_activity in FeedsClient.unfollow ([#323](https://github.com/GetStream/stream-feeds-js/issues/323)) ([5fc9358](https://github.com/GetStream/stream-feeds-js/commit/5fc9358a1c46dc085b2027921e3cad67443adf91))

## [2.11.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.10.0...@stream-io/feeds-client-2.11.0) (2026-11-18)


### Features

* **feeds-client:** add scheduled activities (FEEDS-2164) ([#317](https://github.com/GetStream/stream-feeds-js/issues/317)) ([93f2bbe](https://github.com/GetStream/stream-feeds-js/commit/93f2bbea480bb1b774c2f3cc91d8259b5c16bf9a)), closes [GetStream/stream-node#385](https://github.com/GetStream/stream-node/issues/385)

## [2.10.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.9.0...@stream-io/feeds-client-2.10.0) (2026-11-17)


### Features

* Add getNotificationStatus endpoint ([#319](https://github.com/GetStream/stream-feeds-js/issues/319)) ([1000b77](https://github.com/GetStream/stream-feeds-js/commit/1000b770122a9159b2d65a473e4830c2bc228b25))

## [2.9.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.8.0...@stream-io/feeds-client-2.9.0) (2026-09-29)


### Features

* [FEEDS-1965] add top_level_comment_count to getActivity and getComments ([#315](https://github.com/GetStream/stream-feeds-js/issues/315)) ([cbdcad2](https://github.com/GetStream/stream-feeds-js/commit/cbdcad2085c45a596f6fe63aaa6a55c9060fea03)), closes [#17426](https://github.com/GetStream/stream-feeds-js/issues/17426) [#311](https://github.com/GetStream/stream-feeds-js/issues/311)
* **feeds-client:** regenerate for flattening the sendRequest response and stop passing the default JSON content type ([#314](https://github.com/GetStream/stream-feeds-js/issues/314)) ([b8e8fdf](https://github.com/GetStream/stream-feeds-js/commit/b8e8fdfc69599d8823490e448cbcfc856bd68b9b)), closes [GetStream/chat#17574](https://github.com/GetStream/chat/issues/17574)

## [2.8.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.7.1...@stream-io/feeds-client-2.8.0) (2026-09-21)


### Features

* **feeds-client:** regenerate for reaction write outcome fields ([#311](https://github.com/GetStream/stream-feeds-js/issues/311)) ([4d10b97](https://github.com/GetStream/stream-feeds-js/commit/4d10b975fcf72d80f1de1d9c108039c459229954)), closes [GetStream/chat#17241](https://github.com/GetStream/chat/issues/17241) [GetStream/chat#17241](https://github.com/GetStream/chat/issues/17241) [GetStream/chat#17241](https://github.com/GetStream/chat/issues/17241)

## [2.7.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.7.0...@stream-io/feeds-client-2.7.1) (2026-09-18)


### Bug Fixes

* don't rewatch a feed on reconnect after stopWatching was called ([#310](https://github.com/GetStream/stream-feeds-js/issues/310)) ([d06befb](https://github.com/GetStream/stream-feeds-js/commit/d06befb2d99f56c41975fa358de8cf680f0b95dd))

## [2.7.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.6.1...@stream-io/feeds-client-2.7.0) (2026-08-14)


### Features

* allow custom HTTP headers in client config ([#309](https://github.com/GetStream/stream-feeds-js/issues/309)) ([da96bbd](https://github.com/GetStream/stream-feeds-js/commit/da96bbd665e098118dce9f05fcc59cf9a97f9b65))

## [2.6.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.6.0...@stream-io/feeds-client-2.6.1) (2026-08-07)


### Bug Fixes

* late WS events override state ([#308](https://github.com/GetStream/stream-feeds-js/issues/308)) ([18c46a3](https://github.com/GetStream/stream-feeds-js/commit/18c46a3f260de7b3392a12f0b5df317b40607e12))

## [2.6.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.5.0...@stream-io/feeds-client-2.6.0) (2026-07-16)


### Features

* [FEEDS-1667] Regenerate from OpenAPI with translation support ([#305](https://github.com/GetStream/stream-feeds-js/issues/305)) ([19c27b2](https://github.com/GetStream/stream-feeds-js/commit/19c27b2ce874d6febd11156b324661e0b120163a)), closes [docs-content#1429](https://github.com/GetStream/docs-content/issues/1429)

## [2.5.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.4.0...@stream-io/feeds-client-2.5.0) (2026-06-26)


### Features

* Add batch query activity and comment reactions endpoints ([#300](https://github.com/GetStream/stream-feeds-js/issues/300)) ([258d690](https://github.com/GetStream/stream-feeds-js/commit/258d690e4d8b38fc609fbcfe1aaa6ac3e814111f))


### Bug Fixes

* Fix queryUsers failing test ([#301](https://github.com/GetStream/stream-feeds-js/issues/301)) ([d829f52](https://github.com/GetStream/stream-feeds-js/commit/d829f522581fe4d36d30d498e40648c75b82aeb4))

## [2.4.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.3.0...@stream-io/feeds-client-2.4.0) (2026-06-10)


### Features

* Make merging external with computed interest_weights opt-out ([#293](https://github.com/GetStream/stream-feeds-js/issues/293)) ([112c79c](https://github.com/GetStream/stream-feeds-js/commit/112c79c8596ccabcae18ab7c6f82cc03a9a80f3d))

## [2.4.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.3.0...@stream-io/feeds-client-2.4.0) (2026-06-10)


### Features

* Make merging external with computed interest_weights opt-out ([#293](https://github.com/GetStream/stream-feeds-js/issues/293)) ([112c79c](https://github.com/GetStream/stream-feeds-js/commit/112c79c8596ccabcae18ab7c6f82cc03a9a80f3d))

## [2.3.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.2.0...@stream-io/feeds-client-2.3.0) (2026-05-27)


### Features

* new endpoint for fetching user interests and opt-in flag for purge user activities ([#290](https://github.com/GetStream/stream-feeds-js/issues/290)) ([444cd05](https://github.com/GetStream/stream-feeds-js/commit/444cd05a412437f908c920c182ae625555b491c3))

## [2.2.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.1.0...@stream-io/feeds-client-2.2.0) (2026-05-21)


### Features

* apply filters for aggregated activities ([#287](https://github.com/GetStream/stream-feeds-js/issues/287)) ([7141838](https://github.com/GetStream/stream-feeds-js/commit/7141838de052a5ad80128f0a066a74e8fecde65c))

## [2.1.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-2.0.0...@stream-io/feeds-client-2.1.0) (2026-05-20)


### Features

* Add get or create follow and unfollow endpoints and fix generate command ([#282](https://github.com/GetStream/stream-feeds-js/issues/282)) ([a781713](https://github.com/GetStream/stream-feeds-js/commit/a781713abed58fe7f1674902e702c19ad7d6adb7))

## [2.0.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.10.1...@stream-io/feeds-client-2.0.0) (2026-05-04)


### ⚠ BREAKING CHANGES

* regenerate OpenAPI SDK with breaking model export changes (#281)

### Features

* regenerate OpenAPI SDK with breaking model export changes ([#281](https://github.com/GetStream/stream-feeds-js/issues/281)) ([ee7b3b7](https://github.com/GetStream/stream-feeds-js/commit/ee7b3b738d79cc729a95b5220150bfd2a6c66c19))

## [1.10.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.10.0...@stream-io/feeds-client-1.10.1) (2026-04-29)


### Bug Fixes

* aggregated_activities wiped out by event handler ([#280](https://github.com/GetStream/stream-feeds-js/issues/280)) ([16a95c0](https://github.com/GetStream/stream-feeds-js/commit/16a95c0a39b0f54d03f0715089b53fe405b7a17c))

## [1.10.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.9.0...@stream-io/feeds-client-1.10.0) (2026-04-16)


### Features

* add bookmarks for comments ([#276](https://github.com/GetStream/stream-feeds-js/issues/276)) ([1c6b667](https://github.com/GetStream/stream-feeds-js/commit/1c6b667ae5e134ca4a70791d779eef9eebbc0f2f))
* update to latest open api spec ([#275](https://github.com/GetStream/stream-feeds-js/issues/275)) ([f464617](https://github.com/GetStream/stream-feeds-js/commit/f4646177cf58ddb228d125f2f656c4a0b32c4e95))

## [1.9.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.8.0...@stream-io/feeds-client-1.9.0) (2026-04-07)


### Features

* Add include_flat_activities to enrichment options ([#274](https://github.com/GetStream/stream-feeds-js/issues/274)) ([0ca5a3a](https://github.com/GetStream/stream-feeds-js/commit/0ca5a3ad23e4b6f3a3fa5063908003cd3dd35618))

## [1.8.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.7.0...@stream-io/feeds-client-1.8.0) (2026-04-02)


### Features

* Add activity_copy_limit for follow ([#273](https://github.com/GetStream/stream-feeds-js/issues/273)) ([4d81858](https://github.com/GetStream/stream-feeds-js/commit/4d8185837fa078fe35016fee2baa8d50e25ca9db))

## [1.7.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.6.0...@stream-io/feeds-client-1.7.0) (2026-03-27)


### Features

* Add custom to trigger and target for notifications and description to… ([#272](https://github.com/GetStream/stream-feeds-js/issues/272)) ([8f7961f](https://github.com/GetStream/stream-feeds-js/commit/8f7961fd6245ed95c6959257186b68fdcdf673bd))

## [1.6.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.5.0...@stream-io/feeds-client-1.6.0) (2026-03-25)


### Features

* Add keep_history flag when unfollowing ([#271](https://github.com/GetStream/stream-feeds-js/issues/271)) ([f2f92a4](https://github.com/GetStream/stream-feeds-js/commit/f2f92a4475feac664d21422ee84e050a0831756a))

## [1.5.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.4.0...@stream-io/feeds-client-1.5.0) (2026-03-23)


### Features

* Add id_around for getComments and getCommentReplies ([#270](https://github.com/GetStream/stream-feeds-js/issues/270)) ([6b3a40c](https://github.com/GetStream/stream-feeds-js/commit/6b3a40cc549e43360d06f39686e6bd64d2712fb3))

## [1.4.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.3.0...@stream-io/feeds-client-1.4.0) (2026-03-23)


### Features

* Include "score vars" and ranking expression in getOrCreateFeed response ([#264](https://github.com/GetStream/stream-feeds-js/issues/264)) ([8c07752](https://github.com/GetStream/stream-feeds-js/commit/8c077525fe194348a46ec14158a0b8fc07eb6196))
* include soft-deleted activities ([#266](https://github.com/GetStream/stream-feeds-js/issues/266)) ([a3ca887](https://github.com/GetStream/stream-feeds-js/commit/a3ca887f7d8f41dbfc235c95e00786ed61919e61))

## [1.3.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.2.0...@stream-io/feeds-client-1.3.0) (2026-03-20)


### Features

* [FEEDS-1339] restore comments ([#268](https://github.com/GetStream/stream-feeds-js/issues/268)) ([e32d6fb](https://github.com/GetStream/stream-feeds-js/commit/e32d6fbe2d53d0d328333b370663f761546994fe))

## [1.2.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.1.0...@stream-io/feeds-client-1.2.0) (2026-03-19)


### Features

* support for flat notifications ([#267](https://github.com/GetStream/stream-feeds-js/issues/267)) ([e27a688](https://github.com/GetStream/stream-feeds-js/commit/e27a6885ed8754a831a311b86893c31d13849c01))


### Bug Fixes

* ensure that if enrich_own_fields are set to true own_* fields are updated even if HTTP response arrives after WS ([#262](https://github.com/GetStream/stream-feeds-js/issues/262)) ([94ebf6b](https://github.com/GetStream/stream-feeds-js/commit/94ebf6b0ccd0ddfe452d777a045899626c3b0273))

## [1.1.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-1.0.0...@stream-io/feeds-client-1.1.0) (2026-03-10)


### Features

* ensure correct is_read and is_seen state for older notifications too ([#255](https://github.com/GetStream/stream-feeds-js/issues/255)) ([2eb2fb2](https://github.com/GetStream/stream-feeds-js/commit/2eb2fb250e0589f767c126b568af4e4e3c7ccefc))
* update sdk, add activity metrics endpoints ([#259](https://github.com/GetStream/stream-feeds-js/issues/259)) ([9b27b59](https://github.com/GetStream/stream-feeds-js/commit/9b27b59ef513448f28211471ebb54ae4710f48ea))
* update state from HTTP response - implemented for all feeds methods (useful is feed is not watched) ([#261](https://github.com/GetStream/stream-feeds-js/issues/261)) ([5f52a34](https://github.com/GetStream/stream-feeds-js/commit/5f52a346956333a9ce9f8c5aa3dbf2b6cb663702))

## [1.0.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.51...@stream-io/feeds-client-1.0.0) (2026-03-06)


### ⚠ BREAKING CHANGES

* onNewActivity filter (#251)

### Features

* handle enrich_own_fields req option ([#258](https://github.com/GetStream/stream-feeds-js/issues/258)) ([a21e751](https://github.com/GetStream/stream-feeds-js/commit/a21e751c96df3d19b3a161e106730276aad94094))
* onNewActivity filter ([#251](https://github.com/GetStream/stream-feeds-js/issues/251)) ([cab4a39](https://github.com/GetStream/stream-feeds-js/commit/cab4a3962874b880cef675fc4850b6cbe7a1bf7c))

## [0.3.51](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.50...@stream-io/feeds-client-0.3.51) (2026-03-04)


### Features

* Add optional enrich_own_fields param to endpoints ([#257](https://github.com/GetStream/stream-feeds-js/issues/257)) ([62d4900](https://github.com/GetStream/stream-feeds-js/commit/62d49006093da251d321d7c871a574e8eeeb850c))

## [0.3.50](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.49...@stream-io/feeds-client-0.3.50) (2026-03-02)


### Features

* [FEEDS-1244] regenerate SDK ([#252](https://github.com/GetStream/stream-feeds-js/issues/252)) ([c478611](https://github.com/GetStream/stream-feeds-js/commit/c478611502bf0bceaffbef295988cec7fcded535))

## [0.3.49](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.48...@stream-io/feeds-client-0.3.49) (2026-02-25)


### Features

* add state updates from HTTP response to poll update and close endpoints ([3efafb4](https://github.com/GetStream/stream-feeds-js/commit/3efafb46782167cff6bf762273281c303ef58f54))
* type changes from open api enhancement ([ef8464f](https://github.com/GetStream/stream-feeds-js/commit/ef8464f9bdbfa25683a6b8b04b923fda22e3e716))


### Bug Fixes

* comment insertion logic from WS when sort is first; change default comment sort option ([e095afb](https://github.com/GetStream/stream-feeds-js/commit/e095afb982a8935d19c7d47cca4493c0f78a31ee))

## [0.3.48](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.47...@stream-io/feeds-client-0.3.48) (2026-02-18)


### Features

* add state updates from HTTP response to poll vote endpoints ([b7ed748](https://github.com/GetStream/stream-feeds-js/commit/b7ed7484015202d28612a3a7fc436a2797797cd2))
* New endpoint queryPinnedActivities ([#240](https://github.com/GetStream/stream-feeds-js/issues/240)) ([d458fc5](https://github.com/GetStream/stream-feeds-js/commit/d458fc5a2c5b88d3ca37c0026eb26435f4dd9522))

## [0.3.47](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.46...@stream-io/feeds-client-0.3.47) (2026-02-17)


### Features

* add useMembers hook ([d60d251](https://github.com/GetStream/stream-feeds-js/commit/d60d2513f943f26731673ce714e6dbb4ffca4356))


### Bug Fixes

* add poll to poll cache from parent activity too ([2ecbcf5](https://github.com/GetStream/stream-feeds-js/commit/2ecbcf5a2a636acc726c12bccb53babe49ea3db8))
* prevent WS event handler from wiping friend_reactions and friend… ([#235](https://github.com/GetStream/stream-feeds-js/issues/235)) ([de13b5d](https://github.com/GetStream/stream-feeds-js/commit/de13b5d9d75b3ac32957db392fd9b29e0aeba3ae))
* updating ownVotesByOptionId change didn't picked up by state store ([cb16ac7](https://github.com/GetStream/stream-feeds-js/commit/cb16ac77b39ebaf10ba370a8b7ae8b6094bcb39f))

## [0.3.46](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.45...@stream-io/feeds-client-0.3.46) (2026-02-09)


### Features

* guest login ([#233](https://github.com/GetStream/stream-feeds-js/issues/233)) ([65884fe](https://github.com/GetStream/stream-feeds-js/commit/65884fe9fcbb0d3158a26dd6dcc122a0bfb9f196))

## [0.3.45](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.44...@stream-io/feeds-client-0.3.45) (2026-02-09)

## [0.3.44](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.43...@stream-io/feeds-client-0.3.44) (2026-02-05)


### Features

* Add copy_custom_to_notification ([#230](https://github.com/GetStream/stream-feeds-js/issues/230)) ([a2be104](https://github.com/GetStream/stream-feeds-js/commit/a2be104b952a9a03ab8dd29f78c9728f7356e285))

## [0.3.43](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.42...@stream-io/feeds-client-0.3.43) (2026-02-05)


### Bug Fixes

* rename UnhandledErrorType.FetchingOwnCapabilitiesOnNewActivity t… ([#229](https://github.com/GetStream/stream-feeds-js/issues/229)) ([4f7e0d1](https://github.com/GetStream/stream-feeds-js/commit/4f7e0d17eecd6455966d97629559a83138087381))

## [0.3.42](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.41...@stream-io/feeds-client-0.3.42) (2026-02-03)


### Features

* Add parent_activity to activity for NotificationTarget ([#227](https://github.com/GetStream/stream-feeds-js/issues/227)) ([ade2792](https://github.com/GetStream/stream-feeds-js/commit/ade2792843b81d8da24f8defc603df56f2d39662))

## [0.3.41](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.40...@stream-io/feeds-client-0.3.41) (2026-02-03)


### Features

* add request field `run_activity_processors` to enable customer setting this when changing activity text/images ([#228](https://github.com/GetStream/stream-feeds-js/issues/228)) ([690976f](https://github.com/GetStream/stream-feeds-js/commit/690976f039c44390ee3ef5bc7c75b09c2938b993))

## [0.3.40](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.39...@stream-io/feeds-client-0.3.40) (2026-01-29)


### Bug Fixes

* feeds 1117 support restoring soft deleted activities ([#224](https://github.com/GetStream/stream-feeds-js/issues/224)) ([bf86bb4](https://github.com/GetStream/stream-feeds-js/commit/bf86bb475047a034f2a4587a4bd3cea207fc2238))

## [0.3.39](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.38...@stream-io/feeds-client-0.3.39) (2026-01-29)


* remove unnecessary type from connectUser ([1563665](https://github.com/GetStream/stream-feeds-js/commit/1563665e0bfc66451b6a203b524704a54b15c0cd))


### Features

* allow deleting notifications ([1fead14](https://github.com/GetStream/stream-feeds-js/commit/1fead1410293d8c643a65d86343ad91350caaa0c))
* create ActivityWithStateUpdatesContext ([e742eaf](https://github.com/GetStream/stream-feeds-js/commit/e742eaf30f2bc71bfde43d4670a395e04303a25f))
* new endpoint for restoring soft deleted activity ([#221](https://github.com/GetStream/stream-feeds-js/issues/221)) ([d23d1e6](https://github.com/GetStream/stream-feeds-js/commit/d23d1e68e289ccd117a5c8667289bc74822a0422))

## [0.3.38](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.37...@stream-io/feeds-client-0.3.38) (2026-01-27)


### Features

* anonymous login ([#220](https://github.com/GetStream/stream-feeds-js/issues/220)) ([fd891e9](https://github.com/GetStream/stream-feeds-js/commit/fd891e9e412757a4c26fb39066e59c77afb425db))

## [0.3.37](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.36...@stream-io/feeds-client-0.3.37) (2026-01-23)


### Features

* [FEEDS-1039] handle deletion of mention noti activities when deleting activity ([#219](https://github.com/GetStream/stream-feeds-js/issues/219)) ([6c7a20c](https://github.com/GetStream/stream-feeds-js/commit/6c7a20cba7de2de6ba647fd37034ce875ca75d21))
* Feeds 1130 add edited at for commentresponse ([#217](https://github.com/GetStream/stream-feeds-js/issues/217)) ([af1fd63](https://github.com/GetStream/stream-feeds-js/commit/af1fd636e878a3d6c4f24545beabb87ec53fb407))

## [0.3.36](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.35...@stream-io/feeds-client-0.3.36) (2026-01-22)


* [FEEDS-1039] regenerate SDK ([#212](https://github.com/GetStream/stream-feeds-js/issues/212)) ([e9531a2](https://github.com/GetStream/stream-feeds-js/commit/e9531a2abce4a84669dbe828d750827751dfc4e8))

## [0.3.35](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.34...@stream-io/feeds-client-0.3.35) (2026-01-21)


### Features

* Add selector_source to activity for ranking ([#216](https://github.com/GetStream/stream-feeds-js/issues/216)) ([3336ec3](https://github.com/GetStream/stream-feeds-js/commit/3336ec3f001a370810433543948da16ebae76f3f))

## [0.3.34](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.33...@stream-io/feeds-client-0.3.34) (2026-01-19)


* add tutorial link to readme ([280287b](https://github.com/GetStream/stream-feeds-js/commit/280287bc478a25bd4bee84d979be57edef9ffa7c))


### Bug Fixes

* respect enrichment settings when update feed state from activity… ([#210](https://github.com/GetStream/stream-feeds-js/issues/210)) ([1091ae9](https://github.com/GetStream/stream-feeds-js/commit/1091ae9d6ede7820b551dfbe24854da4ee53c27b))

## [0.3.33](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.32...@stream-io/feeds-client-0.3.33) (2026-01-08)


### Features

* backfill all own_ fields for current_feed received from WS event ([#207](https://github.com/GetStream/stream-feeds-js/issues/207)) ([4d47e94](https://github.com/GetStream/stream-feeds-js/commit/4d47e94ee2080c16ce3c71b18db68d5436c02e2e))
* own_followings hook, add restrict_replies to sample app ([#208](https://github.com/GetStream/stream-feeds-js/issues/208)) ([0ac37bf](https://github.com/GetStream/stream-feeds-js/commit/0ac37bf741c453e0dfd0699d1d85b0e00a70cbf2))

## [0.3.32](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.31...@stream-io/feeds-client-0.3.32) (2025-12-26)


### Features

* Add notification_created when create_notification_activity is sent ([#205](https://github.com/GetStream/stream-feeds-js/issues/205)) ([a1cfd63](https://github.com/GetStream/stream-feeds-js/commit/a1cfd636688090373d96179a5ced11baa7d1a388))

## [0.3.31](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.30...@stream-io/feeds-client-0.3.31) (2025-12-26)


### Features

* Add attachments to update comment request ([#204](https://github.com/GetStream/stream-feeds-js/issues/204)) ([e30a146](https://github.com/GetStream/stream-feeds-js/commit/e30a146534c8c86698849994fa1ce4737d98b05c))

## [0.3.30](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.29...@stream-io/feeds-client-0.3.30) (2025-12-23)


### Features

* Feeds 1024 return the updated poll when castingremoving vote ([#203](https://github.com/GetStream/stream-feeds-js/issues/203)) ([6f7269c](https://github.com/GetStream/stream-feeds-js/commit/6f7269ca487f0d2947be34f82de42e483aead056))

## [0.3.29](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.28...@stream-io/feeds-client-0.3.29) (2025-12-22)


### Features

* add new udpateable fields: custom and filter_tags always in updateFee… ([#202](https://github.com/GetStream/stream-feeds-js/issues/202)) ([21ffea2](https://github.com/GetStream/stream-feeds-js/commit/21ffea2245bf51af21a59bbaf6b07971583148fb))

## [0.3.28](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.27...@stream-io/feeds-client-0.3.28) (2025-12-18)


### Features

* Feeds 999 add support for own followings ([#200](https://github.com/GetStream/stream-feeds-js/issues/200)) ([8f69b26](https://github.com/GetStream/stream-feeds-js/commit/8f69b2656f8f0f4003d65c5659a10b8fb94da332))

## [0.3.27](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.26...@stream-io/feeds-client-0.3.27) (2025-12-17)


### Bug Fixes

* stream-feeds-react-tutorial-related adjustments ([#191](https://github.com/GetStream/stream-feeds-js/issues/191)) ([83abe04](https://github.com/GetStream/stream-feeds-js/commit/83abe04b8c213ca97283348a3471eeb2937594c7))

## [0.3.26](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.25...@stream-io/feeds-client-0.3.26) (2025-12-17)


### Bug Fixes

* React Native doesn't know mapiterator ([#197](https://github.com/GetStream/stream-feeds-js/issues/197)) ([2226a1e](https://github.com/GetStream/stream-feeds-js/commit/2226a1e539235cbfc1ed5dda99e07756e0552d5e))

## [0.3.25](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.24...@stream-io/feeds-client-0.3.25) (2025-12-17)


### Features

* optimize when we update feed state in getOrCreateActiveFeed [REACT-701] ([#195](https://github.com/GetStream/stream-feeds-js/issues/195)) ([42b0ba9](https://github.com/GetStream/stream-feeds-js/commit/42b0ba9a92e2fa7e01b6d5385d9ba88dff441998))

## [0.3.24](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.23...@stream-io/feeds-client-0.3.24) (2025-12-17)


### Bug Fixes

* proper poll typing with user response ([#196](https://github.com/GetStream/stream-feeds-js/issues/196)) ([6d83e88](https://github.com/GetStream/stream-feeds-js/commit/6d83e88d75f8810129f607ec61c1e0ac30b4074c)), closes [#171](https://github.com/GetStream/stream-feeds-js/issues/171)

## [0.3.23](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.22...@stream-io/feeds-client-0.3.23) (2025-12-16)


* add mentioned user id to updateActivity [FEEDS-748] ([#194](https://github.com/GetStream/stream-feeds-js/issues/194)) ([8351abe](https://github.com/GetStream/stream-feeds-js/commit/8351abe275c915900e40b5ef5a8ed252b428e0aa))

## [0.3.22](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.21...@stream-io/feeds-client-0.3.22) (2025-12-16)


### Features

* add new field own_followings ([#193](https://github.com/GetStream/stream-feeds-js/issues/193)) ([b3012a0](https://github.com/GetStream/stream-feeds-js/commit/b3012a01cdc56fa61f9803dd6cf6a91743287fe7))

## [0.3.21](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.20...@stream-io/feeds-client-0.3.21) (2025-12-16)


* add mentioned user id to updateActivity [FEEDS-748] ([#192](https://github.com/GetStream/stream-feeds-js/issues/192)) ([72e9b94](https://github.com/GetStream/stream-feeds-js/commit/72e9b947d9c4a2e6472832c8c09fd1811ae67244))

## [0.3.20](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.19...@stream-io/feeds-client-0.3.20) (2025-12-15)


### Bug Fixes

* **react-native:** axios default require in cjs ([#190](https://github.com/GetStream/stream-feeds-js/issues/190)) ([039d952](https://github.com/GetStream/stream-feeds-js/commit/039d952928b599bb7a92b90cedd5470a2573f53d))

## [0.3.19](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.18...@stream-io/feeds-client-0.3.19) (2025-12-11)


### Bug Fixes

* reactive state updates for follow/unfollow ([#188](https://github.com/GetStream/stream-feeds-js/issues/188)) ([841d436](https://github.com/GetStream/stream-feeds-js/commit/841d43605a5f47cc929b3865f6c13ad26dbbf4c0))

## [0.3.18](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.17...@stream-io/feeds-client-0.3.18) (2025-12-10)


### Bug Fixes

* backfill current feed ([#187](https://github.com/GetStream/stream-feeds-js/issues/187)) ([e215250](https://github.com/GetStream/stream-feeds-js/commit/e215250141aae281464fcec6267934c9a1aecb11))

## [0.3.17](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.16...@stream-io/feeds-client-0.3.17) (2025-12-08)


### Features

* idempotent follow - getOrCreateFollows ([#183](https://github.com/GetStream/stream-feeds-js/issues/183)) ([f327974](https://github.com/GetStream/stream-feeds-js/commit/f3279748d938add84c245bc21e71a73d92a6973b))
* use new ownBatch endpoint (this is an internal endpoint) ([#181](https://github.com/GetStream/stream-feeds-js/issues/181)) ([f9dca65](https://github.com/GetStream/stream-feeds-js/commit/f9dca65cfa164e3da60ac3dc0ddecbd8b38770e2))


### Bug Fixes

* remove anon login, it won't be supported for now ([#185](https://github.com/GetStream/stream-feeds-js/issues/185)) ([d9230ba](https://github.com/GetStream/stream-feeds-js/commit/d9230bafff5ebf7d0a8cb598585896a02b23048a))

## [0.3.16](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.15...@stream-io/feeds-client-0.3.16) (2025-12-03)


* fix lint issues in sample apps ([#172](https://github.com/GetStream/stream-feeds-js/issues/172)) ([eec1ea5](https://github.com/GetStream/stream-feeds-js/commit/eec1ea5502452310606df6032acb36a724d5e714))
* update test setup for anon users ([#175](https://github.com/GetStream/stream-feeds-js/issues/175)) ([c818f71](https://github.com/GetStream/stream-feeds-js/commit/c818f71115f47645bf21f460e6a2398d2d3cac69))


### Features

* Add activity_count to feed response ([#180](https://github.com/GetStream/stream-feeds-js/issues/180)) ([40fa693](https://github.com/GetStream/stream-feeds-js/commit/40fa693cced4ced64986961fe5a7f59e04addd82))

## [0.3.15](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.14...@stream-io/feeds-client-0.3.15) (2025-11-28)


### Features

* support anonymous user connect ([#174](https://github.com/GetStream/stream-feeds-js/issues/174)) ([3463ccf](https://github.com/GetStream/stream-feeds-js/commit/3463ccfc4bfd952ee79a531a0c9928bfd53e8096))

## [0.3.14](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.13...@stream-io/feeds-client-0.3.14) (2025-11-28)


* [FEEDS-991] regenerate SDK ([#170](https://github.com/GetStream/stream-feeds-js/issues/170)) ([cdf3cb2](https://github.com/GetStream/stream-feeds-js/commit/cdf3cb2af6abbd326ad74f5e88e4a657ee39bb77))


### Features

* Add enrichment options for getOrCreateFeed ([#173](https://github.com/GetStream/stream-feeds-js/issues/173)) ([e662fb7](https://github.com/GetStream/stream-feeds-js/commit/e662fb789a620cf6e174b183d9f42c22b5d11f26))

## [0.3.13](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.12...@stream-io/feeds-client-0.3.13) (2025-11-19)


### Features

* Add url enrichment fields for activities and comments ([#168](https://github.com/GetStream/stream-feeds-js/issues/168)) ([7389873](https://github.com/GetStream/stream-feeds-js/commit/73898737b3f555183b402c523461e2cbb860465a))

## [0.3.12](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.11...@stream-io/feeds-client-0.3.12) (2025-11-18)


### Bug Fixes

* OwnUser type misses name and image ([#166](https://github.com/GetStream/stream-feeds-js/issues/166)) ([fa8121d](https://github.com/GetStream/stream-feeds-js/commit/fa8121daae8dd75dc469b7e8158c130fc40a0065))

## [0.3.11](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.10...@stream-io/feeds-client-0.3.11) (2025-11-17)


* regenerate SDK ([#165](https://github.com/GetStream/stream-feeds-js/issues/165)) ([7db5d06](https://github.com/GetStream/stream-feeds-js/commit/7db5d065a49993a359948ea9e2f7c288a34af443))

## [0.3.10](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.9...@stream-io/feeds-client-0.3.10) (2025-11-14)


### Bug Fixes

* add missing current_feed when updating from WS event ([#164](https://github.com/GetStream/stream-feeds-js/issues/164)) ([3516b19](https://github.com/GetStream/stream-feeds-js/commit/3516b1939eeb9e966c65b1d7fd5980d305f96726))

## [0.3.9](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.8...@stream-io/feeds-client-0.3.9) (2025-11-14)


### Bug Fixes

* add missing current_feed in activity.updated ([e6f0d94](https://github.com/GetStream/stream-feeds-js/commit/e6f0d94c9862549844df58a3152d3eb3177b43fb))

## [0.3.8](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.7...@stream-io/feeds-client-0.3.8) (2025-11-12)


### Features

* watch activity ([#149](https://github.com/GetStream/stream-feeds-js/issues/149)) ([9e9c423](https://github.com/GetStream/stream-feeds-js/commit/9e9c42307a6571e826de8a3b1d83a411f4577d4d))

## [0.3.7](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.6...@stream-io/feeds-client-0.3.7) (2025-11-11)


### Features

* [FEEDS-849] support for Feeds collections ([#154](https://github.com/GetStream/stream-feeds-js/issues/154)) ([d00be39](https://github.com/GetStream/stream-feeds-js/commit/d00be39f4a53fd50c9a4648311c9fa84d85fc2cf))

## [0.3.6](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.5...@stream-io/feeds-client-0.3.6) (2025-11-05)


### Bug Fixes

* don't throw error if getOrCreate is called twice with same config ([#160](https://github.com/GetStream/stream-feeds-js/issues/160)) ([200ade9](https://github.com/GetStream/stream-feeds-js/commit/200ade940691c64101d41375ce675139858e8409))

## [0.3.5](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.4...@stream-io/feeds-client-0.3.5) (2025-11-04)


### Features

* Migrate to instance-based logger ([#159](https://github.com/GetStream/stream-feeds-js/issues/159)) ([f2854e0](https://github.com/GetStream/stream-feeds-js/commit/f2854e090da8526f87f89bccd95659de6d2a5069))

## [0.3.4](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.3...@stream-io/feeds-client-0.3.4) (2025-11-04)


### Bug Fixes

* forward all relevant config options from getOrCreate in getNextPage ([#158](https://github.com/GetStream/stream-feeds-js/issues/158)) ([a6216a8](https://github.com/GetStream/stream-feeds-js/commit/a6216a83d26f7045e8fcc38b6ff142e5bc75f7e6))
* getNextPage returns undefined if there is no more page to fetch ([#157](https://github.com/GetStream/stream-feeds-js/issues/157)) ([7bf9093](https://github.com/GetStream/stream-feeds-js/commit/7bf90938585032aec9160b6f07885dd5a681953f))

## [0.3.3](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.2...@stream-io/feeds-client-0.3.3) (2025-10-31)


### Features

* client-side features to support reading feeds with filter ([#155](https://github.com/GetStream/stream-feeds-js/issues/155)) ([8552de1](https://github.com/GetStream/stream-feeds-js/commit/8552de1566560b436b1e62189f0497f8d14fe57f))


### Bug Fixes

* check pinned activities as well when updating from user events ([#153](https://github.com/GetStream/stream-feeds-js/issues/153)) ([d895b94](https://github.com/GetStream/stream-feeds-js/commit/d895b94544eaf58d94467e02f12fce0c5f2f620e))

## [0.3.2](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.1...@stream-io/feeds-client-0.3.2) (2025-10-30)


* add new docs snippet tests ([35c888d](https://github.com/GetStream/stream-feeds-js/commit/35c888d4f0f55a14e7df55a3bc1e7c28acc04130))


### Features

* [FEEDS-702] Gen new openapi spec for restrict replies field ([#152](https://github.com/GetStream/stream-feeds-js/issues/152)) ([2ebb6fb](https://github.com/GetStream/stream-feeds-js/commit/2ebb6fb0dffd18ad65e39f479924a19cdeb488b5))

## [0.3.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.0...@stream-io/feeds-client-0.3.1) (2025-10-30)


* **@stream-io/feeds-client:** release version 0.3.1 ([a824636](https://github.com/GetStream/stream-feeds-js/commit/a82463672e03f03dd7318d3c7b7cf91bd5de0a96))
* **@stream-io/feeds-client:** release version 0.3.1 ([1fbc6fd](https://github.com/GetStream/stream-feeds-js/commit/1fbc6fd1ddd71c83a2a285249b234005a851fcf2))
* add docs test for update partial ([c4b3d73](https://github.com/GetStream/stream-feeds-js/commit/c4b3d739ff5e88dc288fb95f67f09732a95d2c37))
* add sharing activity snippet ([fb4db2d](https://github.com/GetStream/stream-feeds-js/commit/fb4db2d2aaf9422830defbdb54fb34f0c72f145f))
* reenable failing tests ([8c3a02a](https://github.com/GetStream/stream-feeds-js/commit/8c3a02adbe566c3e44a28d57cda1a2a23fe94589))


### Features

* activity feedback event handler; follow suggestion API changes ([#150](https://github.com/GetStream/stream-feeds-js/issues/150)) ([65f4d3e](https://github.com/GetStream/stream-feeds-js/commit/65f4d3edde3c6e5a96d5b5bd87d95bab83cde6ef))

## [0.3.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.0...@stream-io/feeds-client-0.3.1) (2025-10-30)


* **@stream-io/feeds-client:** release version 0.3.1 ([1fbc6fd](https://github.com/GetStream/stream-feeds-js/commit/1fbc6fd1ddd71c83a2a285249b234005a851fcf2))
* add docs test for update partial ([c4b3d73](https://github.com/GetStream/stream-feeds-js/commit/c4b3d739ff5e88dc288fb95f67f09732a95d2c37))
* add sharing activity snippet ([fb4db2d](https://github.com/GetStream/stream-feeds-js/commit/fb4db2d2aaf9422830defbdb54fb34f0c72f145f))
* reenable failing tests ([8c3a02a](https://github.com/GetStream/stream-feeds-js/commit/8c3a02adbe566c3e44a28d57cda1a2a23fe94589))


### Features

* activity feedback event handler; follow suggestion API changes ([#150](https://github.com/GetStream/stream-feeds-js/issues/150)) ([65f4d3e](https://github.com/GetStream/stream-feeds-js/commit/65f4d3edde3c6e5a96d5b5bd87d95bab83cde6ef))

## [0.3.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.3.0...@stream-io/feeds-client-0.3.1) (2025-10-30)


* add docs test for update partial ([c4b3d73](https://github.com/GetStream/stream-feeds-js/commit/c4b3d739ff5e88dc288fb95f67f09732a95d2c37))
* add sharing activity snippet ([fb4db2d](https://github.com/GetStream/stream-feeds-js/commit/fb4db2d2aaf9422830defbdb54fb34f0c72f145f))
* reenable failing tests ([8c3a02a](https://github.com/GetStream/stream-feeds-js/commit/8c3a02adbe566c3e44a28d57cda1a2a23fe94589))


### Features

* activity feedback event handler; follow suggestion API changes ([#150](https://github.com/GetStream/stream-feeds-js/issues/150)) ([65f4d3e](https://github.com/GetStream/stream-feeds-js/commit/65f4d3edde3c6e5a96d5b5bd87d95bab83cde6ef))

## [0.3.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.21...@stream-io/feeds-client-0.3.0) (2025-10-22)


### ⚠ BREAKING CHANGES

* remove unstable util hooks (#146)

### Features

* remove unstable util hooks ([#146](https://github.com/GetStream/stream-feeds-js/issues/146)) ([ac2f6b2](https://github.com/GetStream/stream-feeds-js/commit/ac2f6b26887286695f1c6a31a5616ef4fc0166e0))

## [0.2.21](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.20...@stream-io/feeds-client-0.2.21) (2025-10-22)


* fix tests ([d076fcf](https://github.com/GetStream/stream-feeds-js/commit/d076fcf3838bb46795b73796462ac083841cb7b6))


### Bug Fixes

* resolve [@self](https://github.com/self) in emitted declarations ([#143](https://github.com/GetStream/stream-feeds-js/issues/143)) ([30f7966](https://github.com/GetStream/stream-feeds-js/commit/30f796633a18b49fcea4f0275fd85748f70e44f3)), closes [#142](https://github.com/GetStream/stream-feeds-js/issues/142)

## [0.2.20](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.19...@stream-io/feeds-client-0.2.20) (2025-10-20)


### Bug Fixes

* only send maximum 100 feeds to batch capabilities endpoint ([#141](https://github.com/GetStream/stream-feeds-js/issues/141)) ([5d662da](https://github.com/GetStream/stream-feeds-js/commit/5d662dac991296025612ddad8db076259a04e910))

## [0.2.19](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.18...@stream-io/feeds-client-0.2.19) (2025-10-20)


* fix failing docs snippet test ([b2ccd01](https://github.com/GetStream/stream-feeds-js/commit/b2ccd014150877640f7b50ff954310360839cb1b))


### Features

* ingest own capabilities from responses ([#129](https://github.com/GetStream/stream-feeds-js/issues/129)) ([224d79b](https://github.com/GetStream/stream-feeds-js/commit/224d79b5b8cd1b20c56dd976c163f7071b19c675))


### Bug Fixes

* issue with commonjs exports ([#140](https://github.com/GetStream/stream-feeds-js/issues/140)) ([d8c60b5](https://github.com/GetStream/stream-feeds-js/commit/d8c60b5f284223c181e2ddf1ee651f6f86aa74f2))
* reset throttle state on disconnect user ([#139](https://github.com/GetStream/stream-feeds-js/issues/139)) ([c4406ef](https://github.com/GetStream/stream-feeds-js/commit/c4406ef65a3defd958d9ced3683e947575b5dae7))

## [0.2.18](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.17...@stream-io/feeds-client-0.2.18) (2025-10-14)


### Bug Fixes

* notification status not updated in some cases, reenable notifica… ([#136](https://github.com/GetStream/stream-feeds-js/issues/136)) ([367e34d](https://github.com/GetStream/stream-feeds-js/commit/367e34d2e1446a605986bdb389dbbe1dbe08bd40))
* story use-case fixes ([#137](https://github.com/GetStream/stream-feeds-js/issues/137)) ([bfe2a6f](https://github.com/GetStream/stream-feeds-js/commit/bfe2a6f7a83a785245a34a6c72e572cecd29c340))

## [0.2.17](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.16...@stream-io/feeds-client-0.2.17) (2025-10-09)


### Features

* add support for unique reactions ([#130](https://github.com/GetStream/stream-feeds-js/issues/130)) ([004722f](https://github.com/GetStream/stream-feeds-js/commit/004722f9b369f1e3757de9aaf41b17b24107832a))
* new aggregation format for notifications ([#131](https://github.com/GetStream/stream-feeds-js/issues/131)) ([318f5f5](https://github.com/GetStream/stream-feeds-js/commit/318f5f53b7a422c9815546de4a2af439565397b8))


### Bug Fixes

* Change response to FeedOwnCapability instead of string ([#135](https://github.com/GetStream/stream-feeds-js/issues/135)) ([c45b38a](https://github.com/GetStream/stream-feeds-js/commit/c45b38a1b638e1a208dc4e70abd5a130cf63f7e2))

## [0.2.16](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.15...@stream-io/feeds-client-0.2.16) (2025-10-07)


### Features

* New own_capabilities batch endpoint ([#134](https://github.com/GetStream/stream-feeds-js/issues/134)) ([973f297](https://github.com/GetStream/stream-feeds-js/commit/973f297d74e073ecde7f0acb64b14466b0fb4726))

## [0.2.15](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.14...@stream-io/feeds-client-0.2.15) (2025-10-02)


### Bug Fixes

* rename method ([#133](https://github.com/GetStream/stream-feeds-js/issues/133)) ([e471e2e](https://github.com/GetStream/stream-feeds-js/commit/e471e2ebb6efd82a563472087adc69755f4ef4b9))

## [0.2.14](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.13...@stream-io/feeds-client-0.2.14) (2025-10-02)


### Features

* stories feed implementation ([#132](https://github.com/GetStream/stream-feeds-js/issues/132)) ([99fac15](https://github.com/GetStream/stream-feeds-js/commit/99fac15fd256ec41750433a9e3d2fbb8744dc7aa))

## [0.2.13](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.12...@stream-io/feeds-client-0.2.13) (2025-09-30)


### Features

* allow pagination for feeds with aggregated activities ([#119](https://github.com/GetStream/stream-feeds-js/issues/119)) ([42a5522](https://github.com/GetStream/stream-feeds-js/commit/42a55224c7285d7758656ff3aa5b3a539dc85dfe))

## [0.2.12](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.11...@stream-io/feeds-client-0.2.12) (2025-09-24)


* **feeds-client:** enable verbatim module syntax ([#124](https://github.com/GetStream/stream-feeds-js/issues/124)) ([0a66d09](https://github.com/GetStream/stream-feeds-js/commit/0a66d09c4f7aca7e4d22f64616df95ea873838a4))


### Features

* support for new capabilities ([#128](https://github.com/GetStream/stream-feeds-js/issues/128)) ([ce76d92](https://github.com/GetStream/stream-feeds-js/commit/ce76d9232667ab54f4ef5f01819d09553bd52bf0))

## [0.2.11](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.10...@stream-io/feeds-client-0.2.11) (2025-09-22)


* force new release ([5139482](https://github.com/GetStream/stream-feeds-js/commit/5139482135ab45a23a0b9d72f15613786b63d927))

## [0.2.10](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.9...@stream-io/feeds-client-0.2.10) (2025-09-22)


### Features

* state updates on http responses for comments ([#120](https://github.com/GetStream/stream-feeds-js/issues/120)) ([2c45535](https://github.com/GetStream/stream-feeds-js/commit/2c455351815125d0537c01858e33185b829ca2ec))

## [0.2.9](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.8...@stream-io/feeds-client-0.2.9) (2025-09-18)


### Bug Fixes

* bump core packages and install shim ([#125](https://github.com/GetStream/stream-feeds-js/issues/125)) ([4659634](https://github.com/GetStream/stream-feeds-js/commit/4659634a49cd8dc6c0a04d9199e7eb3ea4e32d19))

## [0.2.8](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.7...@stream-io/feeds-client-0.2.8) (2025-09-17)


* update feeds API spec ([#122](https://github.com/GetStream/stream-feeds-js/issues/122)) ([a29c243](https://github.com/GetStream/stream-feeds-js/commit/a29c243d42d6c5da56b43e1d6091394f3db5419d))
* update filtering example in code snippets tests ([d05c730](https://github.com/GetStream/stream-feeds-js/commit/d05c730d8ce346e7b8ab7df4b4bc54a925e84308))


### Features

* configurable logging mechanism ([#108](https://github.com/GetStream/stream-feeds-js/issues/108)) ([c0fff26](https://github.com/GetStream/stream-feeds-js/commit/c0fff2668b037efd5dde35a288b45dde5e9f72c7))
* reaction state updates on http responses ([#118](https://github.com/GetStream/stream-feeds-js/issues/118)) ([181e150](https://github.com/GetStream/stream-feeds-js/commit/181e150cae97b32fc1264c2188e4ad3ef6b2c976))
* user agent and build revamp ([#121](https://github.com/GetStream/stream-feeds-js/issues/121)) ([c8009b0](https://github.com/GetStream/stream-feeds-js/commit/c8009b00820803e12539f39700787364c220e434))

## [0.2.7](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.6...@stream-io/feeds-client-0.2.7) (2025-09-10)


### Features

* Added user_count_truncated ([#112](https://github.com/GetStream/stream-feeds-js/issues/112)) ([827f222](https://github.com/GetStream/stream-feeds-js/commit/827f2222c8b63a822ea44f8718ec5b3a2cf67373))
* push config method ([#115](https://github.com/GetStream/stream-feeds-js/issues/115)) ([033441d](https://github.com/GetStream/stream-feeds-js/commit/033441d808215aa71396ebbea1b94222fd118a91))

## [0.2.6](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.5...@stream-io/feeds-client-0.2.6) (2025-09-09)


* [FEEDS-708] regenerate client from spec ([#116](https://github.com/GetStream/stream-feeds-js/issues/116)) ([a7e7edd](https://github.com/GetStream/stream-feeds-js/commit/a7e7edde50d37445cc85b051e7a6236f2ee92955))

## [0.2.5](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.4...@stream-io/feeds-client-0.2.5) (2025-09-08)


* add push code snippets to docs snippets tests ([#113](https://github.com/GetStream/stream-feeds-js/issues/113)) ([1f4f6ea](https://github.com/GetStream/stream-feeds-js/commit/1f4f6ead115d24e23bcde99e0dc20b3d85d696e3))


### Features

* add unhandled error events ([#109](https://github.com/GetStream/stream-feeds-js/issues/109)) ([2ac0cf3](https://github.com/GetStream/stream-feeds-js/commit/2ac0cf3adfa963348cf5602b462bda39487ffcaa))


### Bug Fixes

* update possibly stale feeds (`FeedsClient.queryFeeds`) ([#111](https://github.com/GetStream/stream-feeds-js/issues/111)) ([b1660e1](https://github.com/GetStream/stream-feeds-js/commit/b1660e1be4b24d01bb7cd26e11f27b2a46b746af))

## [0.2.4](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.3...@stream-io/feeds-client-0.2.4) (2025-09-04)


* fix docs snippets tests ([879d5d4](https://github.com/GetStream/stream-feeds-js/commit/879d5d48b70cb5ec16b82b145bf46abdb000c428))
* Skip notification tests to be able to release ([c71733e](https://github.com/GetStream/stream-feeds-js/commit/c71733e6e26ca65df1660452fd7ae73ef70f2e98))


### Features

* add TaskID in DeleteFeedResponse ([#107](https://github.com/GetStream/stream-feeds-js/issues/107)) ([153aa23](https://github.com/GetStream/stream-feeds-js/commit/153aa230e415fb20d790f083f0fb1057990e91f5))
* hashtags ([#105](https://github.com/GetStream/stream-feeds-js/issues/105)) ([f5e5e24](https://github.com/GetStream/stream-feeds-js/commit/f5e5e24be1183aab682cae05115f2c04f5543c4d))

## [0.2.3](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.2...@stream-io/feeds-client-0.2.3) (2025-09-01)


### Features

* add the ability to keep search items stable while searching ([#104](https://github.com/GetStream/stream-feeds-js/issues/104)) ([62a9808](https://github.com/GetStream/stream-feeds-js/commit/62a980890ce3a16e34a6d323ef8f58d58d2f8f4c))
* update to latest API spec ([#106](https://github.com/GetStream/stream-feeds-js/issues/106)) ([6555d15](https://github.com/GetStream/stream-feeds-js/commit/6555d15049fddace837cfd592bff2d18293a16be))

## [0.2.2](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.1...@stream-io/feeds-client-0.2.2) (2025-08-25)


### Features

* notification feed support ([#86](https://github.com/GetStream/stream-feeds-js/issues/86)) ([9ba245e](https://github.com/GetStream/stream-feeds-js/commit/9ba245e969c77f5c241fb4f5da93491ba87c3278))
* notification feeds ([#102](https://github.com/GetStream/stream-feeds-js/issues/102)) ([6822da8](https://github.com/GetStream/stream-feeds-js/commit/6822da8516ef83e66fd9b74f5497136ca51f8bda))

## [0.2.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.2.0...@stream-io/feeds-client-0.2.1) (2025-08-20)


### Features

* add membership_level in FeedMemberResponse ([#96](https://github.com/GetStream/stream-feeds-js/issues/96)) ([2aeeefa](https://github.com/GetStream/stream-feeds-js/commit/2aeeefa82abdc885dc52e9fe8249758042f9aed9))
* handle activity pinning ([#91](https://github.com/GetStream/stream-feeds-js/issues/91)) ([4347110](https://github.com/GetStream/stream-feeds-js/commit/4347110ce16c78f9e482d0c08e33dda0840678af))

## [0.2.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.11...@stream-io/feeds-client-0.2.0) (2025-08-18)


### ⚠ BREAKING CHANGES

* API naming review (#92)

### Features

* add `user.updated` handler ([#87](https://github.com/GetStream/stream-feeds-js/issues/87)) ([bc7778d](https://github.com/GetStream/stream-feeds-js/commit/bc7778d533fccbf30b1972e0114aa15e8dc97677))
* API naming review ([#92](https://github.com/GetStream/stream-feeds-js/issues/92)) ([2c12445](https://github.com/GetStream/stream-feeds-js/commit/2c124451a098e739e7dd803a3ca7923dacd07db3))


### Bug Fixes

* privatize watch handlers ([#85](https://github.com/GetStream/stream-feeds-js/issues/85)) ([ec8679d](https://github.com/GetStream/stream-feeds-js/commit/ec8679d6e5d4a0cc82200f7c1219c946921ae715)), closes [#83](https://github.com/GetStream/stream-feeds-js/issues/83)

## [0.1.11](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.10...@stream-io/feeds-client-0.1.11) (2025-08-01)


### Features

* add `feeds.follow.updated` handler & cleanup ([#83](https://github.com/GetStream/stream-feeds-js/issues/83)) ([9f296b8](https://github.com/GetStream/stream-feeds-js/commit/9f296b8cc195c34d6ac36eb53bf92ca8632e5dae))


### Bug Fixes

* real-time comment updates ([#79](https://github.com/GetStream/stream-feeds-js/issues/79)) ([afd485a](https://github.com/GetStream/stream-feeds-js/commit/afd485a489449985c157ce90da453a1e2dbc6fa3))
* update open API spec - unfollow HTTP response now contains follo… ([#81](https://github.com/GetStream/stream-feeds-js/issues/81)) ([0f27ef3](https://github.com/GetStream/stream-feeds-js/commit/0f27ef34e034e52bcdbaca9798b890f17e13fc00))

## [0.1.10](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.9...@stream-io/feeds-client-0.1.10) (2025-07-28)


### Features

* search implementation and bindings ([#78](https://github.com/GetStream/stream-feeds-js/issues/78)) ([02d7dd1](https://github.com/GetStream/stream-feeds-js/commit/02d7dd1fd1f01df411e92db328106987c366e4d4))

## [0.1.9](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.8...@stream-io/feeds-client-0.1.9) (2025-07-28)


### Features

* comments and activity actions ([#76](https://github.com/GetStream/stream-feeds-js/issues/76)) ([5484864](https://github.com/GetStream/stream-feeds-js/commit/54848641043c379e9c9b3d290260375dee5ccfa6))
* consider `depth` option for `loadNextPageComments` ([#65](https://github.com/GetStream/stream-feeds-js/issues/65)) ([5ffc786](https://github.com/GetStream/stream-feeds-js/commit/5ffc78626a8415f2c77d24d234810712b2f1e52c))
* enable queryFeeds without watch: true ([#75](https://github.com/GetStream/stream-feeds-js/issues/75)) ([fbd2851](https://github.com/GetStream/stream-feeds-js/commit/fbd285146fb4cec99711ec4fb18b22e5ae0847e6)), closes [/github.com/GetStream/stream-feeds-js/pull/75/files#diff-5fe26340feefe9212a93cb4f25c7996731c1245bb6253d4c106ef98afbcc3a17](https://github.com/GetStream//github.com/GetStream/stream-feeds-js/pull/75/files/issues/diff-5fe26340feefe9212a93cb4f25c7996731c1245bb6253d4c106ef98afbcc3a17) [/github.com/GetStream/stream-feeds-js/pull/75/files#diff-20886f4c7cbf4a14b78ed974d55bb6d44f278117f37d1864e494443c3ee8f73dR30](https://github.com/GetStream//github.com/GetStream/stream-feeds-js/pull/75/files/issues/diff-20886f4c7cbf4a14b78ed974d55bb6d44f278117f37d1864e494443c3ee8f73dR30)


### Bug Fixes

* adjust how we merge/update members ([#74](https://github.com/GetStream/stream-feeds-js/issues/74)) ([220aa07](https://github.com/GetStream/stream-feeds-js/commit/220aa07868bd56637c37f4b1434020ae548b5a9b))
* catch irrelevant error to avoid test failiure ([#77](https://github.com/GetStream/stream-feeds-js/issues/77)) ([836a8bb](https://github.com/GetStream/stream-feeds-js/commit/836a8bbb58d4d0fe150f4c370d0a05dcc26252cb))

## [0.1.8](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.7...@stream-io/feeds-client-0.1.8) (2025-07-23)


* [FEEDS-538] bump openapi to support notifcation event ([#73](https://github.com/GetStream/stream-feeds-js/issues/73)) ([6829746](https://github.com/GetStream/stream-feeds-js/commit/6829746dd64ac171e17133c1d1a44161346cc17b))

## [0.1.7](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.6...@stream-io/feeds-client-0.1.7) (2025-07-22)


* increase timeouts ([55e77db](https://github.com/GetStream/stream-feeds-js/commit/55e77db1be59e6a03fcd1908db584c1c2102bbca))


### Features

* [FEEDS-588]add stopWatchingFeed endpoint ([#72](https://github.com/GetStream/stream-feeds-js/issues/72)) ([f9a7b87](https://github.com/GetStream/stream-feeds-js/commit/f9a7b87c4c9da08582941f489ee18d22e25cf81a))

## [0.1.6](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.5...@stream-io/feeds-client-0.1.6) (2025-07-22)


* Run tests on CI ([#68](https://github.com/GetStream/stream-feeds-js/issues/68)) ([89b0a4b](https://github.com/GetStream/stream-feeds-js/commit/89b0a4bbce14af563380c17c73188e7e6f688e65))


### Features

* following and user screens ([#71](https://github.com/GetStream/stream-feeds-js/issues/71)) ([7123f0a](https://github.com/GetStream/stream-feeds-js/commit/7123f0a2472ca59da697326e99253ebcbc7db147))


### Bug Fixes

* bookmark is identified by activity id and folder id ([#70](https://github.com/GetStream/stream-feeds-js/issues/70)) ([97ee937](https://github.com/GetStream/stream-feeds-js/commit/97ee937a951de0d76ebf88a6083d3c67d4cef762))

## [0.1.5](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.4...@stream-io/feeds-client-0.1.5) (2025-07-18)


### Features

* add loadNextPage to useComments ([#57](https://github.com/GetStream/stream-feeds-js/issues/57)) ([fef823c](https://github.com/GetStream/stream-feeds-js/commit/fef823ceeb1d181f44607821cb46ec2458e199f3))
* add loadNextPageMembers ([#56](https://github.com/GetStream/stream-feeds-js/issues/56)) ([104dad0](https://github.com/GetStream/stream-feeds-js/commit/104dad0c1440ad26b41b76e1402ef0635e4358ac))
* add useFollowers & useFollowing ([#55](https://github.com/GetStream/stream-feeds-js/issues/55)) ([95bef04](https://github.com/GetStream/stream-feeds-js/commit/95bef04d2d921574fd1461cca0965963bc245910))
* feed context, file uploads and reactions ([#66](https://github.com/GetStream/stream-feeds-js/issues/66)) ([886123a](https://github.com/GetStream/stream-feeds-js/commit/886123aeb243c04d9ae82112634e826518e61089))


### Bug Fixes

* post useComments/useFollows merge fixes ([#64](https://github.com/GetStream/stream-feeds-js/issues/64)) ([2da2670](https://github.com/GetStream/stream-feeds-js/commit/2da2670d9575aba8b3f22d4cc019ae911a92edfb))
* replace `eol` with `checkHasAnotherPage` ([#67](https://github.com/GetStream/stream-feeds-js/issues/67)) ([f490e1f](https://github.com/GetStream/stream-feeds-js/commit/f490e1f16775adac46bccc979d5d0d2ce825f859))

## [0.1.4](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.3...@stream-io/feeds-client-0.1.4) (2025-07-16)


* update to latest openapi ([#62](https://github.com/GetStream/stream-feeds-js/issues/62)) ([82b39ae](https://github.com/GetStream/stream-feeds-js/commit/82b39aee0c62cd9aa1598fb42aaf6637ded83a33))

## [0.1.3](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.2...@stream-io/feeds-client-0.1.3) (2025-07-15)


### Features

* reconcile watched feeds on reconnect ([#54](https://github.com/GetStream/stream-feeds-js/issues/54)) ([b00e7c7](https://github.com/GetStream/stream-feeds-js/commit/b00e7c775a7680a93ff3180944e8e340e155c55e))


### Bug Fixes

* form data undefined values ([#60](https://github.com/GetStream/stream-feeds-js/issues/60)) ([ef8c2f2](https://github.com/GetStream/stream-feeds-js/commit/ef8c2f29b53b24d291531edb1621e39650bf6109))
* remove timeout for file uploads ([#58](https://github.com/GetStream/stream-feeds-js/issues/58)) ([56a3d7d](https://github.com/GetStream/stream-feeds-js/commit/56a3d7d8afa55fb4dedffb97b22a3863e746d13e))

## [0.1.2](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.1...@stream-io/feeds-client-0.1.2) (2025-07-11)


* run CI actions on PRs for main, and on main ([#47](https://github.com/GetStream/stream-feeds-js/issues/47)) ([1a2c35b](https://github.com/GetStream/stream-feeds-js/commit/1a2c35bb1425d6e9f897a153024fdafce7a5e9df))
* Run tests on Node ([#50](https://github.com/GetStream/stream-feeds-js/issues/50)) ([8669bd6](https://github.com/GetStream/stream-feeds-js/commit/8669bd60be696fb40c77d5ba180c605edb660df4))


### Features

* client creation hooks, StreamFeeds wrapper, contexts ([#49](https://github.com/GetStream/stream-feeds-js/issues/49)) ([f5c6059](https://github.com/GetStream/stream-feeds-js/commit/f5c6059e83e0cd1a0ca142d5a4d9871c53b0e88d))
* **gen:** bookmark folder stuff ([#51](https://github.com/GetStream/stream-feeds-js/issues/51)) ([eb5c5be](https://github.com/GetStream/stream-feeds-js/commit/eb5c5be1ce3302e74b0ebaf76d7050f93056d413))
* Update to latest open API spec ([#53](https://github.com/GetStream/stream-feeds-js/issues/53)) ([e7c3f49](https://github.com/GetStream/stream-feeds-js/commit/e7c3f49f12ed19c522dede04dfa8fea8a6cf1d05))


### Bug Fixes

* update source feed on `feeds.follow.created` ([#52](https://github.com/GetStream/stream-feeds-js/issues/52)) ([e2bed97](https://github.com/GetStream/stream-feeds-js/commit/e2bed97d3b3e8b106e193d2d435468e5654c7381))

## [0.1.1](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.1.0...@stream-io/feeds-client-0.1.1) (2025-07-09)


### Features

* add useOwnCapabilities hook ([#42](https://github.com/GetStream/stream-feeds-js/issues/42)) ([cc98328](https://github.com/GetStream/stream-feeds-js/commit/cc98328d434ee1306c0d8d5d7d236626f6481431))


### Bug Fixes

* Handle missing properties in comment reaction WS event, Simplify reaction handling, fix JS tests ([#43](https://github.com/GetStream/stream-feeds-js/issues/43)) ([356e90b](https://github.com/GetStream/stream-feeds-js/commit/356e90bfd4199a7ef44c88de820f11bb52851e47))
* lint issues ([3b87041](https://github.com/GetStream/stream-feeds-js/commit/3b870418018173ef38389dd6b7b05bbf33499c78))

## [0.1.0](https://github.com/GetStream/stream-feeds-js/compare/@stream-io/feeds-client-0.0.0...@stream-io/feeds-client-0.1.0) (2025-07-08)


### ⚠ BREAKING CHANGES

* simulate breaking change in llc
* test breaking change

* **@stream-io/feeds-client:** release version 0.1.0 ([b3232e0](https://github.com/GetStream/stream-feeds-js/commit/b3232e02fde10a8278e540660cfec612c0faec80))
* **@stream-io/feeds-client:** release version 0.1.1 ([8705f23](https://github.com/GetStream/stream-feeds-js/commit/8705f23db22b559b0f03a9b12fd946ae8d952c3c))
* **@stream-io/feeds-client:** release version 0.1.2 ([911a189](https://github.com/GetStream/stream-feeds-js/commit/911a1892f562af8f3b78f50a32eed7e3bc06a0cc))
* **@stream-io/feeds-client:** release version 0.2.0 ([26f0976](https://github.com/GetStream/stream-feeds-js/commit/26f0976dedbbd40fc416104fd80c15c012b007b4))
* clean up changelogs before releasing ([#40](https://github.com/GetStream/stream-feeds-js/issues/40)) ([4ef805f](https://github.com/GetStream/stream-feeds-js/commit/4ef805f901a3251d053eed1147108de86ab195df))
* ESLint + new OpenAPI generated files ([#32](https://github.com/GetStream/stream-feeds-js/issues/32)) ([b600795](https://github.com/GetStream/stream-feeds-js/commit/b600795f29524acd924d31244d4abeb6fb0520b8))
* Prepare package.json for release ([#37](https://github.com/GetStream/stream-feeds-js/issues/37)) ([348475a](https://github.com/GetStream/stream-feeds-js/commit/348475a2ebec7acb3faef3649f8cb420b3c3b2eb))


### Features

* add feeds.feed_member.* handlers ([#22](https://github.com/GetStream/stream-feeds-js/issues/22)) ([956bf67](https://github.com/GetStream/stream-feeds-js/commit/956bf6794c70aab78fa82b8f2103e77c6800b618))
* dummy client change ([0a32a8e](https://github.com/GetStream/stream-feeds-js/commit/0a32a8e0d657f51424e9db16e852cdc26524175e))
* enable npm publishing for LLC ([e1c9443](https://github.com/GetStream/stream-feeds-js/commit/e1c9443cd3d7a9fe0003d2ebd1ec94db18c2dd62))
* react bindings ([#38](https://github.com/GetStream/stream-feeds-js/issues/38)) ([c9c318f](https://github.com/GetStream/stream-feeds-js/commit/c9c318f289dff1f4b5aeceba4c3e0685f458aa47))
* simulate breaking change in llc ([fd9b2cf](https://github.com/GetStream/stream-feeds-js/commit/fd9b2cf858a5073571a0ad4cd7d3df329f845622))
* support bookmark events ([#35](https://github.com/GetStream/stream-feeds-js/issues/35)) ([a582107](https://github.com/GetStream/stream-feeds-js/commit/a5821074dc2aa977a7b10276a69da6c6c3dbfe3c))


### Bug Fixes

* change back to conventional commits ([f633b6e](https://github.com/GetStream/stream-feeds-js/commit/f633b6e929dbb8459e5ceb57d195d478fe1af818))
* follows upgrades ([#15](https://github.com/GetStream/stream-feeds-js/issues/15)) ([5c42d1c](https://github.com/GetStream/stream-feeds-js/commit/5c42d1c7838517d0d43c5db8c65d0ff9d274b8b3))
* lint issues continuation ([9b55a23](https://github.com/GetStream/stream-feeds-js/commit/9b55a23bc3c9a60001f17fb7c0ef81389db11cfb))
* lint issues during build ([ceac228](https://github.com/GetStream/stream-feeds-js/commit/ceac2282e2802f9c8345cfe707caad511dbe329d))
* remove dryrun ([13c70c7](https://github.com/GetStream/stream-feeds-js/commit/13c70c75b179d4fcef407f5bc7c44e32d82c89e6))
* switch to jscutlery for more fine grained control ([#33](https://github.com/GetStream/stream-feeds-js/issues/33)) ([9e47da8](https://github.com/GetStream/stream-feeds-js/commit/9e47da8fc8dfb4da7fc9b76a26a54185b447b7e4))
* test breaking change ([95dee5f](https://github.com/GetStream/stream-feeds-js/commit/95dee5fcc46d3e9c738c1d8aae9268e4784aa8ae))
* try with a fix commit too ([ec191a3](https://github.com/GetStream/stream-feeds-js/commit/ec191a374c0632021e7d1ec81f5c1bdca00daac4))
* try with angular but without prerelease ([2ecd8bb](https://github.com/GetStream/stream-feeds-js/commit/2ecd8bb12bc4e9ab0cb00671adcd2ac1861cb2ec))
* try with angular commit ([b1d9237](https://github.com/GetStream/stream-feeds-js/commit/b1d923742189f309b2b3fffd65361abff0e8fdc2))
* try with conventional commits again ([cd417ec](https://github.com/GetStream/stream-feeds-js/commit/cd417ec6dc0d16650efa4c69f1873d6c5af02e00))
