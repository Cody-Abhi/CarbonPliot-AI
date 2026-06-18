import { useState } from 'react';
import { 
  Car, 
  Flame, 
  UtensilsCrossed, 
  ShoppingBag, 
  CheckCircle2, 
  Plus, 
  Leaf,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CARBON_FACTORS, ActivityLog, EmissionCategory } from '../types';

interface CalculatorProps {
  onAddLog: (log: Omit<ActivityLog, 'id'>) => void;
  onGrantReward: (xp: number, points: number, message: string) => void;
}

export default function Calculator({ onAddLog, onGrantReward }: CalculatorProps) {
  const [activeCategory, setActiveCategory] = useState<EmissionCategory>('transportation');
  const [isSaved, setIsSaved] = useState(false);

  // Form states
  // 1. Transportation
  const [carType, setCarType] = useState<keyof typeof CARBON_FACTORS.transportation>('car_petrol');
  const [carKm, setCarKm] = useState(120);
  const [busKm, setBusKm] = useState(40);
  const [metroKm, setMetroKm] = useState(10);
  const [flightKm, setFlightKm] = useState(0);

  // 2. Food
  const [dietType, setDietType] = useState<keyof typeof CARBON_FACTORS.food>('mixed');
  const [dietDays, setDietDays] = useState(30);

  // 3. Energy
  const [electricityKwh, setElectricityKwh] = useState(180);
  const [lpgKg, setLpgKg] = useState(10);
  const [applianceHrs, setApplianceHrs] = useState(45);

  // 4. Shopping
  const [fashionItems, setFashionItems] = useState(1);
  const [electronicsCount, setElectronicsCount] = useState(0);
  const [shoppingUsd, setShoppingUsd] = useState(120);

  // Calculate current categories
  const getSubtotals = () => {
    const trans = 
      (carKm * CARBON_FACTORS.transportation[carType]) +
      (busKm * CARBON_FACTORS.transportation.bus) +
      (metroKm * CARBON_FACTORS.transportation.metro) +
      (flightKm * CARBON_FACTORS.transportation.flight);

    const foodCost = dietDays * CARBON_FACTORS.food[dietType];
    
    const energy = 
      (electricityKwh * CARBON_FACTORS.energy.electricity_kwh) +
      (lpgKg * CARBON_FACTORS.energy.lpg_kg) +
      (applianceHrs * CARBON_FACTORS.energy.appliances_hr);

    const shop = 
      (fashionItems * CARBON_FACTORS.shopping.fashion_item) +
      (electronicsCount * CARBON_FACTORS.shopping.electronics) +
      (shoppingUsd * CARBON_FACTORS.shopping.general_usd);

    return {
      transportation: parseFloat(trans.toFixed(1)),
      food: parseFloat(foodCost.toFixed(1)),
      energy: parseFloat(energy.toFixed(1)),
      shopping: parseFloat(shop.toFixed(1)),
    };
  };

  const subtotals = getSubtotals();
  const currentCategoryValue = subtotals[activeCategory];
  const totalCarbon = parseFloat(
    (subtotals.transportation + subtotals.food + subtotals.energy + subtotals.shopping).toFixed(1)
  );

  const getLogPayload = (): { description: string, amount: number } => {
    switch (activeCategory) {
      case 'transportation':
        return {
          description: `Commutes (${carKm}km Drive, ${busKm}km Bus, ${metroKm}km Rail, ${flightKm}km Flight)`,
          amount: carKm + busKm + metroKm + flightKm,
        };
      case 'food':
        return {
          description: `Diet Profile: ${dietType.toUpperCase()} for ${dietDays} days`,
          amount: dietDays,
        };
      case 'energy':
        return {
          description: `Home utility emission (${electricityKwh}kWh Grid, ${lpgKg}kg Gas, ${applianceHrs}hr Appliances)`,
          amount: electricityKwh + lpgKg + applianceHrs,
        };
      case 'shopping':
        return {
          description: `Shopping footprint details (Fashion Items: ${fashionItems}, Tech: ${electronicsCount}, Spend: $${shoppingUsd})`,
          amount: fashionItems + electronicsCount + Math.round(shoppingUsd),
        };
    }
  };

  const handleSaveToLog = () => {
    const payload = getLogPayload();
    onAddLog({
      date: new Date().toISOString().split('T')[0],
      category: activeCategory,
      description: payload.description,
      amount: payload.amount,
      carbonEmission: currentCategoryValue,
    });

    // Award rewards
    onGrantReward(
      150, 
      25, 
      `Logged ${activeCategory.toUpperCase()} carbon profile! Added ${currentCategoryValue} kg CO2 emission snapshot + earned 150 XP & 25 Eco-Points!`
    );

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const categories = [
    { id: 'transportation', label: 'Travel & Mobility', icon: Car, color: 'from-blue-500 to-cyan-400' },
    { id: 'food', label: 'Diet & Nutrition', icon: UtensilsCrossed, color: 'from-emerald-500 to-green-400' },
    { id: 'energy', label: 'Household Energy', icon: Flame, color: 'from-amber-500 to-orange-400' },
    { id: 'shopping', label: 'Retail & Spend', icon: ShoppingBag, color: 'from-purple-500 to-pink-400' },
  ];

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8" id="calculator-view">
      {/* Overview Headings */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between border-b border-gray-150 dark:border-zinc-800 pb-6 gap-4">
        <div className="text-left">
          <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mb-2" id="calc-title">
            Environmental Carbon Calculator
          </h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 max-w-xl font-medium">
            Input carbon load descriptors to log real activities. Review how your lifestyle feeds into atmospheric greenhouse volumes.
          </p>
        </div>
        
        {/* Large Counter Box */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-4 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-450 font-bold">
            <Leaf className="w-6 h-6 animate-pulse" />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-wider font-bold">Estimated Total Footprint</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-mono font-black text-gray-900 dark:text-white">{totalCarbon}</span>
              <span className="text-xs text-gray-400 dark:text-zinc-500 font-bold">kg CO2 / mo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Selector Left & Controls Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column -- Categories Selectors */}
        <div className="lg:col-span-4 space-y-3 flex flex-col">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = activeCategory === cat.id;
            const subtotal = subtotals[cat.id as EmissionCategory];
            
            return (
              <button
                id={`calc-cat-btn-${cat.id}`}
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as EmissionCategory)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-emerald-50/75 dark:bg-emerald-950/20 border-emerald-450 dark:border-emerald-600 shadow-sm' 
                    : 'bg-white dark:bg-zinc-900 border-gray-100 dark:border-zinc-800 hover:border-gray-150 dark:hover:border-zinc-700 hover:bg-gray-50/60 dark:hover:bg-zinc-850/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${cat.color} text-white`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-sans font-bold text-gray-900 dark:text-white">{cat.label}</h4>
                    <p className="text-xs text-gray-400 dark:text-zinc-500 capitalize font-medium">{cat.id}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-gray-900 dark:text-white">
                    {subtotal} <span className="text-[10px] text-gray-400 dark:text-zinc-500">kg</span>
                  </div>
                  <p className="text-[10px] font-mono text-emerald-650 dark:text-emerald-400 font-bold">
                    {Math.round((subtotal / Math.max(1, totalCarbon)) * 100)}%
                  </p>
                </div>
              </button>
            );
          })}

          {/* Quick FAQ info panel */}
          <div className="bg-gray-50 dark:bg-zinc-900/30 border border-gray-100 dark:border-zinc-800/80 p-5 rounded-2xl mt-auto space-y-2 text-left">
            <h5 className="text-xs font-sans font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 font-bold" />
              Scientific Metric Standard
            </h5>
            <p className="text-xs text-gray-500 dark:text-zinc-400 leading-relaxed font-semibold">
              Calculations leverage official emission indices. An average global citizen outputs ~400 kg CO2 / month. Our hackathon goal is to guide you close to local carbon neutral limits!
            </p>
          </div>
        </div>

        {/* Right Column -- Interactive Inputs Form Panel */}
        <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-3xl p-6 relative shadow-sm text-left">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Transportation Inputs */}
              {activeCategory === 'transportation' && (
                <div className="space-y-6" id="calc-transport-form">
                  <h3 className="text-lg font-sans font-bold text-gray-900 dark:text-white flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <Car className="w-5 h-5 text-emerald-500" />
                    Commute & Flight Calculator
                  </h3>

                  {/* Engine Mode Box */}
                  <div className="space-y-2 text-left">
                    <label className="text-xs font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-black">Car Engine Standard</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setCarType('car_petrol')}
                        className={`p-3.5 rounded-xl border text-xs text-center font-bold tracking-tight transition-all cursor-pointer ${
                          carType === 'car_petrol' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-600 text-emerald-700 dark:text-emerald-400 shadow-sm' 
                            : 'bg-white dark:bg-zinc-950 border-gray-100 dark:border-zinc-850 text-gray-650 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        Petrol / SUV (0.22 kg/km)
                      </button>
                      <button 
                        onClick={() => setCarType('car_electric')}
                        className={`p-3.5 rounded-xl border text-xs text-center font-bold tracking-tight transition-all cursor-pointer ${
                          carType === 'car_electric' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-600 text-emerald-700 dark:text-emerald-400 shadow-sm' 
                            : 'bg-white dark:bg-zinc-950 border-gray-100 dark:border-zinc-850 text-gray-650 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        Electric EV (0.05 kg/km)
                      </button>
                    </div>
                  </div>

                  {/* Drive Distance slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Car Distance (Monthly commute)</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{carKm} km</span>
                    </div>
                    <input 
                      type="range" min="0" max="1000" step="10" 
                      value={carKm} 
                      onChange={(e) => setCarKm(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Bus Distance Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Bus Transit Distance</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{busKm} km</span>
                    </div>
                    <input 
                      type="range" min="0" max="500" step="10" 
                      value={busKm} 
                      onChange={(e) => setBusKm(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Metro Rail Distance Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Metro / High Speed Rail Commute</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{metroKm} km</span>
                    </div>
                    <input 
                      type="range" min="0" max="400" step="5" 
                      value={metroKm} 
                      onChange={(e) => setMetroKm(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Long Flight Miles */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Aerial Flight Distance</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{flightKm} km</span>
                    </div>
                    <input 
                      type="range" min="0" max="4000" step="100" 
                      value={flightKm} 
                      onChange={(e) => setFlightKm(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              )}

              {/* Food Diet Selection */}
              {activeCategory === 'food' && (
                <div className="space-y-6" id="calc-food-form">
                  <h3 className="text-lg font-sans font-bold text-gray-900 dark:text-white flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <UtensilsCrossed className="w-5 h-5 text-emerald-500" />
                    Nutrition & Diet Carbon Calculator
                  </h3>

                  <div className="space-y-3 text-left">
                    <label className="text-xs font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-black">Select Nutritional Profile</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { key: 'vegan', name: 'Vegan Plant-based 🌿', desc: '1.5 kg CO2/day' },
                        { key: 'vegetarian', name: 'Vegetarian Dairy 🧀', desc: '2.8 kg CO2/day' },
                        { key: 'mixed', name: 'Mixed Diet Style 🍗', desc: '4.8 kg CO2/day' },
                        { key: 'meat_heavy', name: 'Meat Intensive 🥩', desc: '8.2 kg CO2/day' },
                      ].map((item) => (
                        <button
                          key={item.key}
                          onClick={() => setDietType(item.key as any)}
                          className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                            dietType === item.key 
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-600 text-emerald-900 dark:text-emerald-100 shadow-sm' 
                              : 'bg-white dark:bg-zinc-950 border-gray-100 dark:border-zinc-850 text-gray-600 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900'
                          }`}
                        >
                          <span className="text-xs font-bold text-gray-800 dark:text-white">{item.name}</span>
                          <span className="text-[10px] text-emerald-650 dark:text-emerald-400 mt-1.5 font-mono font-bold animate-pulse">{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Profile Days */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Days per month on this nutritional profile</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{dietDays} days</span>
                    </div>
                    <input 
                      type="range" min="1" max="30" step="1" 
                      value={dietDays} 
                      onChange={(e) => setDietDays(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              )}

              {/* Household Energy Inputs */}
              {activeCategory === 'energy' && (
                <div className="space-y-6" id="calc-energy-form">
                  <h3 className="text-lg font-sans font-bold text-gray-900 dark:text-white flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <Flame className="w-5 h-5 text-emerald-500" />
                    Utility Energy Calculator
                  </h3>

                  {/* Grid Electricity */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Electricity Consumed (Billing Statement)</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{electricityKwh} kWh/mo</span>
                    </div>
                    <input 
                      type="range" min="0" max="600" step="10" 
                      value={electricityKwh} 
                      onChange={(e) => setElectricityKwh(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* LPG Fuel */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">LPG Cooking Gas Used</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{lpgKg} kg/mo</span>
                    </div>
                    <input 
                      type="range" min="0" max="40" step="1" 
                      value={lpgKg} 
                      onChange={(e) => setLpgKg(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* High draw appliance hours */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">Intensive Appliances active usage (AC, Dryer, Oven)</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{applianceHrs} hours/mo</span>
                    </div>
                    <input 
                      type="range" min="0" max="150" step="5" 
                      value={applianceHrs} 
                      onChange={(e) => setApplianceHrs(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              )}

              {/* Shopping spend category */}
              {activeCategory === 'shopping' && (
                <div className="space-y-6" id="calc-shopping-form">
                  <h3 className="text-lg font-sans font-bold text-gray-900 dark:text-white flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <ShoppingBag className="w-5 h-5 text-emerald-500" />
                    Retail & Spend-Based Carbon Calculator
                  </h3>

                  {/* Fast Fashion slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">New clothing garments (Fast Fashion items)</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{fashionItems} items/mo</span>
                    </div>
                    <input 
                      type="range" min="0" max="10" step="1" 
                      value={fashionItems} 
                      onChange={(e) => setFashionItems(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Electronics items */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">New Electronic devices (Smartphone, tablet, smart-home tech)</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">{electronicsCount} units/mo</span>
                    </div>
                    <input 
                      type="range" min="0" max="4" step="1" 
                      value={electronicsCount} 
                      onChange={(e) => setElectronicsCount(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* General USD */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-600 dark:text-zinc-300 font-semibold">General Consumer Purchase Spend (Utility products, toys, etc.)</span>
                      <span className="font-mono text-emerald-650 dark:text-emerald-400 font-extrabold">${shoppingUsd}</span>
                    </div>
                    <input 
                      type="range" min="0" max="1000" step="25" 
                      value={shoppingUsd} 
                      onChange={(e) => setShoppingUsd(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Actions & Result Indicators */}
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 dark:text-zinc-500 font-mono font-bold">Category Total:</span>
              <span className="text-lg font-mono font-black text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 px-3.5 py-1.5 rounded-xl">
                {currentCategoryValue} kg CO2
              </span>
            </div>

            <button
              id="calc-submit-btn"
              onClick={handleSaveToLog}
              disabled={isSaved}
              className={`w-full sm:w-auto px-6 py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm cursor-pointer transition-all ${
                isSaved 
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400' 
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white hover:shadow-lg shadow-sm'
              }`}
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 animate-bounce shrink-0" />
                  Synced Log Perfectly!
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 shrink-0" />
                  Commit Data Point to Dashboard
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
