# e-Stat API endpoint coverage

This deterministic report is generated from `src/services/estatSpec.js`.
The source inventory includes endpoint version, HTTP method, normalized path, format, operation ID, tool mapping, read/mutation classification, permission, parameter allowlist, and test mapping.

**Coverage:** 65/65 documented versioned endpoint-format combinations are mapped to dedicated MCP operation tools. There are 25 version-operation tools.

Official references:
- https://www.e-stat.go.jp/api/en/api-info/api-spec
- https://www.e-stat.go.jp/api/api-info/e-stat-manual3-0
- https://www.e-stat.go.jp/api/api-info/e-stat-manual2-1
- https://www.e-stat.go.jp/api/api-info/e-stat-manual
- https://www.e-stat.go.jp/api/sites/default/files/uploads/2014/12/API-specVer1.0.pdf

## Operation schemas

| Version | Operation | MCP tool | Formats | Allowed parameters (appId is injected from Vault) | Required |
| --- | --- | --- | --- | --- | --- |
| 1.0 | getStatsList | `estat_v1_0_get_stats_list` | xml | lang, surveyYears, openYears, statsField, statsCode, searchWord, searchKind, statsNameList | — |
| 1.0 | getMetaInfo | `estat_v1_0_get_meta_info` | xml | lang, statsDataId | statsDataId |
| 1.0 | getStatsData | `estat_v1_0_get_stats_data` | xml, json, jsonp | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, startPosition, limit, metaGetFlg, cntGetFlg, callback | exactly one of dataSetId / statsDataId |
| 1.0 | postDataset | `estat_v1_0_post_dataset` | xml | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, processMode, dataSetName, penSpecified | — |
| 1.0 | refDataset | `estat_v1_0_ref_dataset` | xml | lang, dataSetId | — |
| 2.0 | getStatsList | `estat_v2_0_get_stats_list` | xml, json, jsonp | lang, surveyYears, openYears, statsField, statsCode, searchWord, searchKind, statsNameList, startPosition, limit, updatedDate, callback | — |
| 2.0 | getMetaInfo | `estat_v2_0_get_meta_info` | xml, json, jsonp | lang, statsDataId, callback | statsDataId |
| 2.0 | getStatsData | `estat_v2_0_get_stats_data` | xml, json, jsonp | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, startPosition, limit, metaGetFlg, cntGetFlg, callback | exactly one of dataSetId / statsDataId |
| 2.0 | postDataset | `estat_v2_0_post_dataset` | xml | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, processMode, dataSetName, openSpecified | — |
| 2.0 | refDataset | `estat_v2_0_ref_dataset` | xml, json, jsonp | lang, dataSetId, callback | — |
| 2.0 | getDataCatalog | `estat_v2_0_get_data_catalog` | xml, json, jsonp | lang, surveyYears, openYears, statsField, statsCode, searchWord, dataType, catalogId, resourceId, startPosition, limit, updatedDate, callback | — |
| 2.1 | getStatsList | `estat_v2_1_get_stats_list` | xml, json, jsonp | lang, surveyYears, openYears, statsField, statsCode, searchWord, searchKind, statsNameList, startPosition, limit, updatedDate, callback | — |
| 2.1 | getMetaInfo | `estat_v2_1_get_meta_info` | xml, json, jsonp | lang, statsDataId, callback | statsDataId |
| 2.1 | getStatsData | `estat_v2_1_get_stats_data` | xml, json, jsonp, csv | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, startPosition, limit, metaGetFlg, cntGetFlg, sectionHeaderFlg, callback | exactly one of dataSetId / statsDataId |
| 2.1 | postDataset | `estat_v2_1_post_dataset` | xml | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, processMode, dataSetName, openSpecified | — |
| 2.1 | refDataset | `estat_v2_1_ref_dataset` | xml, json, jsonp | lang, dataSetId, callback | — |
| 2.1 | getDataCatalog | `estat_v2_1_get_data_catalog` | xml, json, jsonp | lang, surveyYears, openYears, statsField, statsCode, searchWord, dataType, catalogId, resourceId, startPosition, limit, updatedDate, callback | — |
| 2.1 | getStatsDatas | `estat_v2_1_get_stats_datas` | xml, json, csv | lang, metaGetFlg, sectionHeaderFlg, statsDatasSpec; statsDatasSpec items: dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, startPosition, limit, Limit | — |
| 3.0 | getStatsList | `estat_v3_0_get_stats_list` | xml, json, jsonp, csv | lang, surveyYears, openYears, statsField, statsCode, searchWord, searchKind, statsNameList, startPosition, limit, updatedDate, collectArea, explanationGetFlg, callback | — |
| 3.0 | getMetaInfo | `estat_v3_0_get_meta_info` | xml, json, jsonp, csv | lang, statsDataId, explanationGetFlg, callback | statsDataId |
| 3.0 | getStatsData | `estat_v3_0_get_stats_data` | xml, json, jsonp, csv | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, startPosition, limit, metaGetFlg, cntGetFlg, explanationGetFlg, annotationGetFlg, replaceSpChar, sectionHeaderFlg, callback | exactly one of dataSetId / statsDataId |
| 3.0 | postDataset | `estat_v3_0_post_dataset` | xml | lang, dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, lvCat01, cdCat01, cdCat01From, cdCat01To, lvCat02, cdCat02, cdCat02From, cdCat02To, lvCat03, cdCat03, cdCat03From, cdCat03To, lvCat04, cdCat04, cdCat04From, cdCat04To, lvCat05, cdCat05, cdCat05From, cdCat05To, lvCat06, cdCat06, cdCat06From, cdCat06To, lvCat07, cdCat07, cdCat07From, cdCat07To, lvCat08, cdCat08, cdCat08From, cdCat08To, lvCat09, cdCat09, cdCat09From, cdCat09To, lvCat10, cdCat10, cdCat10From, cdCat10To, lvCat11, cdCat11, cdCat11From, cdCat11To, lvCat12, cdCat12, cdCat12From, cdCat12To, lvCat13, cdCat13, cdCat13From, cdCat13To, lvCat14, cdCat14, cdCat14From, cdCat14To, lvCat15, cdCat15, cdCat15From, cdCat15To, processMode, dataSetName, openSpecified | — |
| 3.0 | refDataset | `estat_v3_0_ref_dataset` | xml, json, jsonp | lang, dataSetId, collectArea, explanationGetFlg, callback | — |
| 3.0 | getDataCatalog | `estat_v3_0_get_data_catalog` | xml, json, jsonp | lang, surveyYears, openYears, statsField, statsCode, searchWord, dataType, catalogId, resourceId, startPosition, limit, updatedDate, collectArea, explanationGetFlg, callback | — |
| 3.0 | getStatsDatas | `estat_v3_0_get_stats_datas` | xml, json, csv | lang, metaGetFlg, explanationGetFlg, annotationGetFlg, replaceSpChar, sectionHeaderFlg, statsDatasSpec; statsDatasSpec items: dataSetId, statsDataId, lvTab, cdTab, cdTabFrom, cdTabTo, lvTime, cdTime, cdTimeFrom, cdTimeTo, lvArea, cdArea, cdAreaFrom, cdAreaTo, startPosition, limit, Limit | — |

## Endpoint-to-tool coverage

| Version | Method | Path | Operation | Output | MCP tool | Classification | Permission | Status | Tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.0 | GET | `/rest/1.0/app/getStatsList` | getStatsList | xml | `estat_v1_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 1.0 | GET | `/rest/1.0/app/getMetaInfo` | getMetaInfo | xml | `estat_v1_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 1.0 | GET | `/rest/1.0/app/getStatsData` | getStatsData | xml | `estat_v1_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 1.0 | GET | `/rest/1.0/app/json/getStatsData` | getStatsData | json | `estat_v1_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 1.0 | GET | `/rest/1.0/app/jsonp/getStatsData` | getStatsData | jsonp | `estat_v1_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 1.0 | POST | `/rest/1.0/app/postDataset` | postDataset | xml | `estat_v1_0_post_dataset` | mutating | e-Stat application ID and MCP administrator authorization | complete | tests/estat.test.js |
| 1.0 | GET | `/rest/1.0/app/refDataset` | refDataset | xml | `estat_v1_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/getStatsList` | getStatsList | xml | `estat_v2_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/json/getStatsList` | getStatsList | json | `estat_v2_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/jsonp/getStatsList` | getStatsList | jsonp | `estat_v2_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/getMetaInfo` | getMetaInfo | xml | `estat_v2_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/json/getMetaInfo` | getMetaInfo | json | `estat_v2_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/jsonp/getMetaInfo` | getMetaInfo | jsonp | `estat_v2_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/getStatsData` | getStatsData | xml | `estat_v2_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/json/getStatsData` | getStatsData | json | `estat_v2_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/jsonp/getStatsData` | getStatsData | jsonp | `estat_v2_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | POST | `/rest/2.0/app/postDataset` | postDataset | xml | `estat_v2_0_post_dataset` | mutating | e-Stat application ID and MCP administrator authorization | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/refDataset` | refDataset | xml | `estat_v2_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/json/refDataset` | refDataset | json | `estat_v2_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/jsonp/refDataset` | refDataset | jsonp | `estat_v2_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/getDataCatalog` | getDataCatalog | xml | `estat_v2_0_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/json/getDataCatalog` | getDataCatalog | json | `estat_v2_0_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.0 | GET | `/rest/2.0/app/jsonp/getDataCatalog` | getDataCatalog | jsonp | `estat_v2_0_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/getStatsList` | getStatsList | xml | `estat_v2_1_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/json/getStatsList` | getStatsList | json | `estat_v2_1_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/jsonp/getStatsList` | getStatsList | jsonp | `estat_v2_1_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/getMetaInfo` | getMetaInfo | xml | `estat_v2_1_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/json/getMetaInfo` | getMetaInfo | json | `estat_v2_1_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/jsonp/getMetaInfo` | getMetaInfo | jsonp | `estat_v2_1_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/getStatsData` | getStatsData | xml | `estat_v2_1_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/json/getStatsData` | getStatsData | json | `estat_v2_1_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/jsonp/getStatsData` | getStatsData | jsonp | `estat_v2_1_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/getSimpleStatsData` | getStatsData | csv | `estat_v2_1_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | POST | `/rest/2.1/app/postDataset` | postDataset | xml | `estat_v2_1_post_dataset` | mutating | e-Stat application ID and MCP administrator authorization | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/refDataset` | refDataset | xml | `estat_v2_1_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/json/refDataset` | refDataset | json | `estat_v2_1_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/jsonp/refDataset` | refDataset | jsonp | `estat_v2_1_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/getDataCatalog` | getDataCatalog | xml | `estat_v2_1_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/json/getDataCatalog` | getDataCatalog | json | `estat_v2_1_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | GET | `/rest/2.1/app/jsonp/getDataCatalog` | getDataCatalog | jsonp | `estat_v2_1_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | POST | `/rest/2.1/app/getStatsDatas` | getStatsDatas | xml | `estat_v2_1_get_stats_datas` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | POST | `/rest/2.1/app/json/getStatsDatas` | getStatsDatas | json | `estat_v2_1_get_stats_datas` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 2.1 | POST | `/rest/2.1/app/getSimpleStatsDatas` | getStatsDatas | csv | `estat_v2_1_get_stats_datas` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getStatsList` | getStatsList | xml | `estat_v3_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/json/getStatsList` | getStatsList | json | `estat_v3_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/jsonp/getStatsList` | getStatsList | jsonp | `estat_v3_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getSimpleStatsList` | getStatsList | csv | `estat_v3_0_get_stats_list` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getMetaInfo` | getMetaInfo | xml | `estat_v3_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/json/getMetaInfo` | getMetaInfo | json | `estat_v3_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/jsonp/getMetaInfo` | getMetaInfo | jsonp | `estat_v3_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getSimpleMetaInfo` | getMetaInfo | csv | `estat_v3_0_get_meta_info` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getStatsData` | getStatsData | xml | `estat_v3_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/json/getStatsData` | getStatsData | json | `estat_v3_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/jsonp/getStatsData` | getStatsData | jsonp | `estat_v3_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getSimpleStatsData` | getStatsData | csv | `estat_v3_0_get_stats_data` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | POST | `/rest/3.0/app/postDataset` | postDataset | xml | `estat_v3_0_post_dataset` | mutating | e-Stat application ID and MCP administrator authorization | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/refDataset` | refDataset | xml | `estat_v3_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/json/refDataset` | refDataset | json | `estat_v3_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/jsonp/refDataset` | refDataset | jsonp | `estat_v3_0_ref_dataset` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/getDataCatalog` | getDataCatalog | xml | `estat_v3_0_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/json/getDataCatalog` | getDataCatalog | json | `estat_v3_0_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | GET | `/rest/3.0/app/jsonp/getDataCatalog` | getDataCatalog | jsonp | `estat_v3_0_get_data_catalog` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | POST | `/rest/3.0/app/getStatsDatas` | getStatsDatas | xml | `estat_v3_0_get_stats_datas` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | POST | `/rest/3.0/app/json/getStatsDatas` | getStatsDatas | json | `estat_v3_0_get_stats_datas` | read-only | e-Stat application ID | complete | tests/estat.test.js |
| 3.0 | POST | `/rest/3.0/app/getSimpleStatsDatas` | getStatsDatas | csv | `estat_v3_0_get_stats_datas` | read-only | e-Stat application ID | complete | tests/estat.test.js |

`getStatsDatas` uses HTTP POST but is classified read-only; `postDataset` is mutating and requires MCP administrator authorization. Dataset deletion is selected by the documented `processMode=D` parameter. JSONP requires a validated callback name. `postDataset` and bulk reads use form-urlencoded request bodies as specified by e-Stat.

The v1.0 source is the official PDF (released 2014-10-31, document revision May 2018); the other sources are the official versioned HTML specifications.
