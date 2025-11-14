/* ==============================================================
   Gemini AI + OpenWeather
   ============================================================== */

const MOCK_WARDROBE = [
  { type: 'top', name: 'Light T-Shirt', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHl7q7MkPhhR3XzNRYTUvTVS0wbSPLjgvKGypfuuEFOybPk7VzN5lLbFNaqNvuoQqzSIxPkqMOlB5VeYYD2LvDLcC0QHA4SEH3wRylbUH3gQc1ibIZHsNd2fBtU0_g2IgtSQlr0AqLpOvgU3xVGAoAyC7U4wow0FyUVm_yZ8rpeu_TtUL8TPtmGAbxorJh0iXmIVRKGOL_8ZBruFefocrIUvWV51qjeWBwk09rtOkpzQ3uwNxO16hidJlQf-_qh0GIIAdWNWiI5yA' },
  { type: 'bottom', name: 'Jeans', img: 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { type: 'shoes', name: 'White Sneakers', img: 'https://images.pexels.com/photos/1464625/pexels-photo-1464625.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { type: 'top', name: 'Yellow Hoodie', img: 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { type: 'accessory', name: 'Classic Hat', img: 'https://images.pexels.com/photos/984619/pexels-photo-984619.jpeg?auto=compress&cs=tinysrgb&w=600' },
];

const USER_PROFILE = {
  name: 'Leha',
  gender: 'Male',
  bodyType: 'Rectangle',
  height: "5'9\"",
  preferredStyles: ['Casual', 'Vintage']
};
const savedProfile = JSON.parse(localStorage.getItem('stylemate-profile') || '{}');
if (savedProfile.name) USER_PROFILE.name = savedProfile.name;
if (savedProfile.gender) USER_PROFILE.gender = savedProfile.gender;
if (savedProfile.bodyType) USER_PROFILE.bodyType = savedProfile.bodyType;
if (savedProfile.preferredStyles) USER_PROFILE.preferredStyles = savedProfile.preferredStyles;

let CURRENT_WEATHER = { tempC: 22, condition: 'sunny' };

/* --------------------------------------------------------------
   1. Load APIs
   -------------------------------------------------------------- */
async function loadWeather() {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY_NAME}&appid=${OPENWEATHER_API_KEY}&units=metric`);
    const data = await res.json();
    CURRENT_WEATHER.tempC = Math.round(data.main.temp);
    CURRENT_WEATHER.condition = data.weather[0].main.toLowerCase();
    updateWeatherUI();
  } catch (e) {
    console.error('Weather failed', e);
  }
}

function updateWeatherUI() {
  const el = document.getElementById('weather-info');
  if (el) {
    el.innerHTML = `Suggested for today (${CURRENT_WEATHER.tempC}°C, ${CURRENT_WEATHER.condition}) <span class="material-symbols-outlined align-middle text-yellow-500">sunny</span>`;
  }
}

/* --------------------------------------------------------------
   2. Wardrobe Management
   -------------------------------------------------------------- */
function getWardrobe() {
  let wardrobe = JSON.parse(localStorage.getItem('stylemate-wardrobe') || '[]');
  if (wardrobe.length === 0) {
    wardrobe = MOCK_WARDROBE;
    saveWardrobe(wardrobe);
  }
  return wardrobe;
}
function saveWardrobe(wardrobe) {
  localStorage.setItem('stylemate-wardrobe', JSON.stringify(wardrobe));
}
function addWardrobeItem(item) {
  const wardrobe = getWardrobe();
  wardrobe.push(item);
  saveWardrobe(wardrobe);
  renderWardrobe();
  checkEmptyState();
}
function removeItem(name) {
  let wardrobe = getWardrobe();
  wardrobe = wardrobe.filter(i => i.name !== name);
  saveWardrobe(wardrobe);
  renderWardrobe();
  checkEmptyState();
}

/* --------------------------------------------------------------
   3. Render Wardrobe
   -------------------------------------------------------------- */
function renderWardrobe() {
  const container = document.getElementById('wardrobe-grid');
  if (!container) return;
  const wardrobe = getWardrobe();
  container.innerHTML = wardrobe.map(item => `
    <div class="flex flex-col gap-2 group relative">
      <div class="relative w-full aspect-square bg-cover bg-center rounded-xl overflow-hidden shadow-sm"
           style="background-image: url('${item.img || getPlaceholderImg(item.type)}')">
        <button onclick="removeItem('${item.name}')"
                class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded-full w-7 h-7 text-sm flex items-center justify-center shadow-md">
          ×
        </button>
      </div>
      <p class="text-xs font-medium text-center truncate px-1">${item.name}</p>
    </div>
  `).join('');
}

function getPlaceholderImg(type) {
  const map = {
    top: 'https://images.pexels.com/photos/853151/pexels-photo-853151.jpeg?auto=compress&cs=tinysrgb&w=600',
    bottom: 'https://images.pexels.com/photos/4210864/pexels-photo-4210864.jpeg?auto=compress&cs=tinysrgb&w=600',
    shoes: 'https://images.pexels.com/photos/7860038/pexels-photo-7860038.jpeg?auto=compress&cs=tinysrgb&w=600',
    accessory: 'https://images.pexels.com/photos/1464625/pexels-photo-1464625.jpeg?auto=compress&cs=tinysrgb&w=600',
  };
  return map[type] || 'https://via.placeholder.com/300?text=No+Image';
}

function checkEmptyState() {
  const container = document.getElementById('wardrobe-grid');
  const empty = document.getElementById('empty-state');
  if (!container || !empty) return;
  const wardrobe = getWardrobe();
  if (wardrobe.length === 0) {
    empty.classList.remove('hidden');
    container.classList.add('hidden');
  } else {
    empty.classList.add('hidden');
    container.classList.remove('hidden');
  }
}

/* --------------------------------------------------------------
   4. AI Prompt
   -------------------------------------------------------------- */
function buildGeminiPrompt(wardrobe) {
  const items = wardrobe.length
    ? wardrobe.map(i => `• ${i.type}: ${i.name}`).join('\n')
    : 'No items. Suggest a generic casual outfit.';

  return `
You are StyleMate, an AI professional stylist.

USER: ${USER_PROFILE.gender}, ${USER_PROFILE.bodyType} body, ${USER_PROFILE.height}, prefers ${USER_PROFILE.preferredStyles.join(', ')}.
WEATHER: ${CURRENT_WEATHER.tempC}°C, ${CURRENT_WEATHER.condition}.
WARDROBE:
${items}

Use ONLY items from wardrobe.
Return valid JSON only:

{
  "top": "exact name",
  "bottom": "exact name",
  "shoes": "exact name",
  "accessory": "" or "exact name",
  "description": "1 short sentence"
}
`.trim();
}

/* --------------------------------------------------------------
   5. Call Gemini API (instead of ML for now)
   -------------------------------------------------------------- */
async function generateOutfitWithGemini() {
  const wardrobe = getWardrobe();
  const prompt = buildGeminiPrompt(wardrobe);

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    })
  });

  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || [null, text];
  return JSON.parse(jsonMatch[1]);
}

/* --------------------------------------------------------------
   6. Update UI
   -------------------------------------------------------------- */
function updateOutfitUI(outfit) {
  const desc = document.querySelector('.outfit-description');
  if (desc) desc.textContent = outfit.description;

  ['top', 'bottom', 'shoes', 'accessory'].forEach(type => {
    const el = document.querySelector(`[data-item="${type}"]`);
    if (!el) return;
    const p = el.querySelector('p');
    const imgDiv = el.querySelector('.item-img');
    if (p && outfit[type]) {
      p.textContent = outfit[type];
      el.style.display = 'flex';
      if (imgDiv) {
        const item = getWardrobe().find(i => i.name === outfit[type]);
        imgDiv.style.backgroundImage = `url('${item?.img || getPlaceholderImg(type)}')`;
      }
    } else if (type === 'accessory') {
      el.style.display = 'none';
    }
  });
}

/* --------------------------------------------------------------
   7. Regenerate Button
   -------------------------------------------------------------- */
async function handleRegenerate() {
  const btn = document.getElementById('regenerate-btn');
  if (!btn) return;
  btn.disabled = true;
  btn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Thinking…';
  try {
    await loadWeather(); // refresh weather
    const outfit = await generateOutfitWithGemini();
    updateOutfitUI(outfit);
  } catch (e) {
    console.error(e);
    alert('Failed to generate outfit. Check API keys.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<span class="material-symbols-outlined">refresh</span> Regenerate`;
  }
}

/* --------------------------------------------------------------
   8. Add Item Form
   -------------------------------------------------------------- */
function initAddForm() {
  const form = document.getElementById('add-item-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const type = document.getElementById('item-type').value;
    const name = document.getElementById('item-name').value.trim();
    const img = document.getElementById('item-photo').value.trim() || getPlaceholderImg(type);
    if (!name) return;
    addWardrobeItem({ type, name, img });
    form.reset();
    document.getElementById('add-modal').classList.add('hidden');
  });
}

/* --------------------------------------------------------------
   9. Init
   -------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  loadWeather();
  renderWardrobe();
  checkEmptyState();
  initAddForm();

  const regen = document.getElementById('regenerate-btn');
  if (regen) regen.addEventListener('click', handleRegenerate);
});

window.removeItem = removeItem;