import { Country } from '../types/country';
import { CommodityId, CountryResourceProfile } from '../types/trade';


export function createCountryResourceProfiles(country: Partial<Country>): Record<CommodityId, CountryResourceProfile> {
  const gdp = country.gdp || 100;
  const pop = country.population || 10000000;
  const id = country.id || 'GEN';
  const sr = country.strategicResources || { oil: 0, gas: 0, agriculture: 0, minerals: 0, techChips: 0 };

  const profiles: Partial<Record<CommodityId, CountryResourceProfile>> = {};

  const commodityIds: CommodityId[] = [
    'oil', 'gas', 'rareEarths', 'criticalMinerals', 'techChips',
    'agriculture', 'uranium', 'heavyMachinery', 'pharmaceuticals', 'greenTech', 'fertilizers'
  ];

  for (const cId of commodityIds) {
    let baseProd = (gdp / 100) * 10;
    let baseCons = (gdp / 100) * 9 + (pop / 1000000) * 2;

    // Customizações por ID e tipo de país
    if (cId === 'oil') {
      if (id === 'SAU') { baseProd = 320; baseCons = 60; }
      else if (id === 'RUS') { baseProd = 300; baseCons = 110; }
      else if (id === 'USA') { baseProd = 380; baseCons = 370; }
      else if (id === 'BRA') { baseProd = 120; baseCons = 85; }
      else if (id === 'CHN') { baseProd = 140; baseCons = 420; }
      else if (id === 'IRN' || id === 'IRQ' || id === 'ARE' || id === 'KWT') { baseProd = 180; baseCons = 35; }
      else if (id === 'JPN' || id === 'DEU' || id === 'KOR' || id === 'TWN') { baseProd = 5; baseCons = 160; }
      else {
        baseProd = Math.max(5, (gdp / 50) * (1 + (sr.oil || 0) / 100));
        baseCons = Math.max(10, (gdp / 40) + (pop / 2000000));
      }
    } else if (cId === 'gas') {
      if (id === 'RUS') { baseProd = 350; baseCons = 120; }
      else if (id === 'USA') { baseProd = 340; baseCons = 290; }
      else if (id === 'QAT' || id === 'IRN') { baseProd = 220; baseCons = 40; }
      else if (id === 'BRA') { baseProd = 45; baseCons = 40; }
      else if (id === 'CHN') { baseProd = 110; baseCons = 240; }
      else if (id === 'DEU' || id === 'ITA') { baseProd = 10; baseCons = 110; }
      else {
        baseProd = Math.max(5, (gdp / 60) * (1 + (sr.gas || 0) / 100));
        baseCons = Math.max(8, (gdp / 50));
      }
    } else if (cId === 'rareEarths') {
      if (id === 'CHN') { baseProd = 350; baseCons = 150; }
      else if (id === 'USA') { baseProd = 50; baseCons = 130; }
      else if (id === 'AUS') { baseProd = 110; baseCons = 25; }
      else if (id === 'BRA') { baseProd = 45; baseCons = 20; }
      else if (id === 'RUS') { baseProd = 60; baseCons = 40; }
      else {
        baseProd = Math.max(2, (gdp / 120) * (1 + (sr.minerals || 0) / 150));
        baseCons = Math.max(5, (gdp / 90));
      }
    } else if (cId === 'criticalMinerals') {
      if (id === 'CHN') { baseProd = 380; baseCons = 220; }
      else if (id === 'CHL' || id === 'AUS' || id === 'COD') { baseProd = 280; baseCons = 20; }
      else if (id === 'BRA') { baseProd = 110; baseCons = 45; }
      else if (id === 'USA') { baseProd = 70; baseCons = 180; }
      else if (id === 'DEU' || id === 'JPN') { baseProd = 15; baseCons = 140; }
      else {
        baseProd = Math.max(5, (gdp / 80) * (1 + (sr.minerals || 0) / 100));
        baseCons = Math.max(10, (gdp / 70));
      }
    } else if (cId === 'techChips') {
      if (id === 'TWN') { baseProd = 420; baseCons = 45; }
      else if (id === 'KOR') { baseProd = 290; baseCons = 60; }
      else if (id === 'USA') { baseProd = 220; baseCons = 260; }
      else if (id === 'JPN') { baseProd = 160; baseCons = 120; }
      else if (id === 'CHN') { baseProd = 180; baseCons = 380; }
      else if (id === 'DEU' || id === 'NLD') { baseProd = 130; baseCons = 110; }
      else if (id === 'BRA' || id === 'IND' || id === 'RUS') { baseProd = 15; baseCons = 120; }
      else {
        baseProd = Math.max(2, (gdp / 150) * (1 + (sr.techChips || 0) / 100));
        baseCons = Math.max(8, (gdp / 60));
      }
    } else if (cId === 'agriculture') {
      if (id === 'BRA') { baseProd = 390; baseCons = 120; }
      else if (id === 'USA') { baseProd = 380; baseCons = 160; }
      else if (id === 'ARG' || id === 'UKR') { baseProd = 180; baseCons = 30; }
      else if (id === 'RUS') { baseProd = 210; baseCons = 95; }
      else if (id === 'CHN') { baseProd = 320; baseCons = 390; }
      else if (id === 'IND') { baseProd = 280; baseCons = 270; }
      else if (id === 'EGY' || id === 'SAU' || id === 'JPN') { baseProd = 20; baseCons = 140; }
      else {
        baseProd = Math.max(10, (pop / 1500000) * 15 * (1 + (sr.agriculture || 0) / 100));
        baseCons = Math.max(10, (pop / 1500000) * 14);
      }
    } else if (cId === 'uranium') {
      if (id === 'KAZ' || id === 'CAN' || id === 'AUS') { baseProd = 240; baseCons = 20; }
      else if (id === 'RUS') { baseProd = 190; baseCons = 60; }
      else if (id === 'USA') { baseProd = 40; baseCons = 160; }
      else if (id === 'FRA') { baseProd = 10; baseCons = 140; }
      else if (id === 'BRA') { baseProd = 35; baseCons = 20; }
      else {
        baseProd = Math.max(1, (gdp / 200));
        baseCons = country.armedForces?.nuclearStatus === 'Potência Nuclear' ? 40 : 5;
      }
    } else if (cId === 'heavyMachinery') {
      if (id === 'CHN') { baseProd = 450; baseCons = 250; }
      else if (id === 'USA') { baseProd = 240; baseCons = 220; }
      else if (id === 'DEU' || id === 'JPN') { baseProd = 190; baseCons = 80; }
      else if (id === 'KOR') { baseProd = 150; baseCons = 50; }
      else if (id === 'BRA') { baseProd = 55; baseCons = 65; }
      else {
        baseProd = Math.max(5, (gdp / 90));
        baseCons = Math.max(5, (gdp / 80));
      }
    } else if (cId === 'pharmaceuticals') {
      if (id === 'IND') { baseProd = 320; baseCons = 140; }
      else if (id === 'USA') { baseProd = 360; baseCons = 260; }
      else if (id === 'CHE' || id === 'DEU') { baseProd = 220; baseCons = 45; }
      else if (id === 'CHN') { baseProd = 240; baseCons = 200; }
      else if (id === 'BRA') { baseProd = 60; baseCons = 90; }
      else {
        baseProd = Math.max(5, (gdp / 100));
        baseCons = Math.max(5, (pop / 2000000) * 10);
      }
    } else if (cId === 'greenTech') {
      if (id === 'CHN') { baseProd = 440; baseCons = 200; }
      else if (id === 'USA') { baseProd = 190; baseCons = 180; }
      else if (id === 'DEU' || id === 'DNK') { baseProd = 140; baseCons = 70; }
      else if (id === 'BRA') { baseProd = 80; baseCons = 50; }
      else {
        baseProd = Math.max(5, (gdp / 120));
        baseCons = Math.max(5, (gdp / 110));
      }
    } else if (cId === 'fertilizers') {
      if (id === 'RUS') { baseProd = 340; baseCons = 60; }
      else if (id === 'CAN' || id === 'BLR') { baseProd = 220; baseCons = 30; }
      else if (id === 'CHN') { baseProd = 260; baseCons = 210; }
      else if (id === 'BRA') { baseProd = 40; baseCons = 280; }
      else if (id === 'USA') { baseProd = 160; baseCons = 150; }
      else if (id === 'IND') { baseProd = 90; baseCons = 220; }
      else {
        baseProd = Math.max(5, (gdp / 100));
        baseCons = Math.max(5, (gdp / 90));
      }
    }

    baseProd = Math.round(baseProd);
    baseCons = Math.round(baseCons);
    const surplus = baseProd - baseCons;
    const maxStockpile = Math.round(baseCons * 6); // 6 meses de consumo
    const initialStockpile = Math.round(baseCons * (surplus >= 0 ? 3.5 : 1.5));
    const importDep = baseCons > 0 && surplus < 0 ? Math.min(100, Math.round((Math.abs(surplus) / baseCons) * 100)) : 0;

    profiles[cId] = {
      commodityId: cId,
      production: baseProd,
      consumption: baseCons,
      stockpile: initialStockpile,
      maxStockpile,
      exportSurplus: surplus,
      importDependency: importDep,
    };
  }

  return profiles as Record<CommodityId, CountryResourceProfile>;
}

export function enrichCountryWithTradeDefaults(country: Country): Country {
  const resourceProfiles = country.resourceProfiles || createCountryResourceProfiles(country);
  return {
    ...country,
    resourceProfiles,
    activeTradeDeals: country.activeTradeDeals || [],
    targetedEmbargoes: country.targetedEmbargoes || [],
    tradeCurrencyPreference: country.tradeCurrencyPreference || (country.alliances?.includes('BRICS') ? 'LOCAL_BRICS' : 'USD'),
    tradeBalanceMonthly: country.tradeBalanceMonthly || 0,
    industrialProjects: country.industrialProjects || [],
  };
}
