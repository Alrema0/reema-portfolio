// Source data for the Saudi water consumption project page.
// Generated from https://github.com/Alrema0/saudi-water-consumption-analysis (outputs/web_data.json).

export interface WaterRegion {
  id: string;
  ar: string;
  series: number[];
  lpcd2022: number | null;
  popShare: number | null;
  anomalyYears: number[];
  volume2022: number | null;
}

export const WATER_YEARS: number[] = [2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018];

export const WATER_REGIONS: WaterRegion[] = [
  {
    "id": "Riyadh",
    "ar": "الرياض",
    "series": [
      289,
      292,
      292,
      285,
      293,
      304,
      337,
      353,
      357,
      348
    ],
    "lpcd2022": 353,
    "popShare": 26.7,
    "anomalyYears": [],
    "volume2022": 1106.9
  },
  {
    "id": "Makkah",
    "ar": "مكة المكرمة",
    "series": [
      189,
      214,
      237,
      241,
      246,
      248,
      237,
      233,
      240,
      237
    ],
    "lpcd2022": 279,
    "popShare": 24.9,
    "anomalyYears": [],
    "volume2022": 815.9
  },
  {
    "id": "Madinah",
    "ar": "المدينة المنورة",
    "series": [
      229,
      232,
      219,
      220,
      235,
      231,
      231,
      242,
      258,
      300
    ],
    "lpcd2022": 344,
    "popShare": 6.6,
    "anomalyYears": [],
    "volume2022": 266.6
  },
  {
    "id": "Al-Qassim",
    "ar": "القصيم",
    "series": [
      295,
      263,
      252,
      245,
      243,
      241,
      258,
      244,
      124,
      326
    ],
    "lpcd2022": 330,
    "popShare": 4.2,
    "anomalyYears": [
      2017
    ],
    "volume2022": 162.8
  },
  {
    "id": "Eastern Region",
    "ar": "المنطقة الشرقية",
    "series": [
      380,
      344,
      370,
      374,
      377,
      374,
      364,
      378,
      381,
      368
    ],
    "lpcd2022": 352,
    "popShare": 15.9,
    "anomalyYears": [],
    "volume2022": 657.3
  },
  {
    "id": "Asir",
    "ar": "عسير",
    "series": [
      78,
      83,
      85,
      89,
      98,
      99,
      104,
      127,
      125,
      127
    ],
    "lpcd2022": 161,
    "popShare": 6.3,
    "anomalyYears": [],
    "volume2022": 119.1
  },
  {
    "id": "Tabuk",
    "ar": "تبوك",
    "series": [
      192,
      199,
      174,
      168,
      283,
      299,
      211,
      220,
      158,
      209
    ],
    "lpcd2022": 226,
    "popShare": 2.8,
    "anomalyYears": [],
    "volume2022": 74.3
  },
  {
    "id": "Hail",
    "ar": "حائل",
    "series": [
      137,
      136,
      110,
      105,
      130,
      170,
      220,
      224,
      228,
      245
    ],
    "lpcd2022": 226,
    "popShare": 2.3,
    "anomalyYears": [],
    "volume2022": 61.0
  },
  {
    "id": "Northern Borders",
    "ar": "الحدود الشمالية",
    "series": [
      108,
      143,
      136,
      202,
      170,
      162,
      164,
      181,
      224,
      248
    ],
    "lpcd2022": 194,
    "popShare": 1.2,
    "anomalyYears": [],
    "volume2022": 27.3
  },
  {
    "id": "Jazan",
    "ar": "جازان",
    "series": [
      36,
      35,
      31,
      57,
      66,
      76,
      136,
      108,
      102,
      147
    ],
    "lpcd2022": 218,
    "popShare": 4.4,
    "anomalyYears": [
      2015
    ],
    "volume2022": 112.6
  },
  {
    "id": "Najran",
    "ar": "نجران",
    "series": [
      56,
      54,
      47,
      45,
      114,
      88,
      108,
      116,
      105,
      143
    ],
    "lpcd2022": 143,
    "popShare": 1.8,
    "anomalyYears": [],
    "volume2022": 30.2
  },
  {
    "id": "Al-Bahah",
    "ar": "الباحة",
    "series": [
      57,
      60,
      61,
      80,
      102,
      153,
      232,
      254,
      189,
      180
    ],
    "lpcd2022": 308,
    "popShare": 1.1,
    "anomalyYears": [],
    "volume2022": 39.8
  },
  {
    "id": "Al-Jouf",
    "ar": "الجوف",
    "series": [
      225,
      239,
      240,
      246,
      228,
      225,
      222,
      242,
      149,
      253
    ],
    "lpcd2022": 177,
    "popShare": 1.9,
    "anomalyYears": [
      2017
    ],
    "volume2022": 39.5
  },
  {
    "id": "Kingdom",
    "ar": "المملكة",
    "series": [
      227,
      231,
      235,
      238,
      249,
      253,
      263,
      270,
      265,
      278
    ],
    "lpcd2022": null,
    "popShare": null,
    "anomalyYears": [],
    "volume2022": null
  }
];

export const WATER_SECTOR = {
  "years": [
    2010,
    2011,
    2012,
    2013,
    2014,
    2015,
    2016,
    2017,
    2018
  ],
  "Municipal": [
    2284,
    2423,
    2527,
    2731,
    2874,
    3025,
    3129,
    3150,
    3392
  ],
  "Industrial": [
    753,
    800,
    843,
    890,
    930,
    977,
    1015,
    1000,
    1400
  ],
  "Agricultural": [
    14410,
    15970,
    17514,
    18639,
    19612,
    20831,
    19789,
    19200,
    21200
  ]
};

export const WATER_BACKTEST_SUMMARY = [
  {
    "method": "Last value (2018)",
    "MAE_lpcd": 39.2,
    "MAPE_pct": 16.7,
    "pop_weighted_MAPE_pct": 10.5,
    "regions_within_10pct": 6.0
  },
  {
    "method": "Linear trend (OLS)",
    "MAE_lpcd": 38.2,
    "MAPE_pct": 16.7,
    "pop_weighted_MAPE_pct": 10.7,
    "regions_within_10pct": 5.0
  },
  {
    "method": "Robust trend (Theil-Sen)",
    "MAE_lpcd": 41.9,
    "MAPE_pct": 18.0,
    "pop_weighted_MAPE_pct": 11.0,
    "regions_within_10pct": 5.0
  },
  {
    "method": "Average of 2016-2018",
    "MAE_lpcd": 44.2,
    "MAPE_pct": 18.5,
    "pop_weighted_MAPE_pct": 12.2,
    "regions_within_10pct": 3.0
  }
];

export const WATER_BACKTEST_BY_REGION = [
  {
    "region_en": "Riyadh",
    "forecast_2022": 348.0,
    "actual_2022": 353.0,
    "abs_pct_error": 1.4
  },
  {
    "region_en": "Makkah",
    "forecast_2022": 237.0,
    "actual_2022": 279.0,
    "abs_pct_error": 15.1
  },
  {
    "region_en": "Madinah",
    "forecast_2022": 300.0,
    "actual_2022": 344.0,
    "abs_pct_error": 12.8
  },
  {
    "region_en": "Al-Qassim",
    "forecast_2022": 326.0,
    "actual_2022": 330.0,
    "abs_pct_error": 1.2
  },
  {
    "region_en": "Eastern Region",
    "forecast_2022": 368.0,
    "actual_2022": 352.0,
    "abs_pct_error": 4.5
  },
  {
    "region_en": "Asir",
    "forecast_2022": 127.0,
    "actual_2022": 161.0,
    "abs_pct_error": 21.1
  },
  {
    "region_en": "Tabuk",
    "forecast_2022": 209.0,
    "actual_2022": 226.0,
    "abs_pct_error": 7.5
  },
  {
    "region_en": "Hail",
    "forecast_2022": 245.0,
    "actual_2022": 226.0,
    "abs_pct_error": 8.4
  },
  {
    "region_en": "Northern Borders",
    "forecast_2022": 248.0,
    "actual_2022": 194.0,
    "abs_pct_error": 27.8
  },
  {
    "region_en": "Jazan",
    "forecast_2022": 147.0,
    "actual_2022": 218.0,
    "abs_pct_error": 32.6
  },
  {
    "region_en": "Najran",
    "forecast_2022": 143.0,
    "actual_2022": 143.0,
    "abs_pct_error": 0.0
  },
  {
    "region_en": "Al-Bahah",
    "forecast_2022": 180.0,
    "actual_2022": 308.0,
    "abs_pct_error": 41.6
  },
  {
    "region_en": "Al-Jouf",
    "forecast_2022": 253.0,
    "actual_2022": 177.0,
    "abs_pct_error": 42.9
  }
];
