
// ============================
// PIXEL PET - MAIN SYSTEM
// ============================

// สถานะเริ่มต้นของแมว
const defaultPet = {
    happiness: 80,
    energy: 80,
    bond: 0,
    name: "Mochi"
};

// โหลดข้อมูลเก่า
let pet = {
    ...defaultPet,
    ...JSON.parse(localStorage.getItem("pixelPet") || "{}")
};

let weatherCode = null;

// บันทึกข้อมูล
function savePet() {
    localStorage.setItem("pixelPet", JSON.stringify(pet));
}

// อัปเดตหน้าจอ
function updateUI() {
    document.getElementById("catName").textContent = pet.name;

    document.getElementById("happinessValue").textContent =
        pet.happiness + "%";

    document.getElementById("energyValue").textContent =
        pet.energy + "%";

    document.getElementById("bondValue").textContent =
        pet.bond + "%";

    document.getElementById("happinessBar").style.width =
        pet.happiness + "%";

    document.getElementById("energyBar").style.width =
        pet.energy + "%";

    document.getElementById("bondBar").style.width =
        pet.bond + "%";

    updateMood();
    savePet();
}

// จำกัดค่าให้อยู่ระหว่าง 0-100
function clamp(value) {
    return Math.max(0, Math.min(100, value));
}

// เปลี่ยนอารมณ์
function updateMood() {
    const cat = document.getElementById("cat");
    const mood = document.getElementById("mood");

    cat.classList.remove("playing");

    if (pet.energy < 20) {
        mood.textContent = "💤 กำลังง่วง";
        cat.src = "assets/cat/sleeping.png";
    }
    else if (pet.happiness < 30) {
        mood.textContent = "☹️ กำลังเหงา";
        cat.src = "assets/cat/sad.png";
    }
    else if (weatherCode !== null &&
        (weatherCode === 0 || weatherCode === 1)) {
        mood.textContent = "☀️ อารมณ์ดีเพราะอากาศสดใส";
        cat.src = "assets/cat/happy.png";
    }
    else if (weatherCode !== null &&
        (weatherCode >= 51 && weatherCode <= 99)) {
        mood.textContent = "🌧️ วันนี้ฝนตก ขอพักก่อน";
        cat.src = "assets/cat/idle.png";
    }
    else {
        mood.textContent = "♡ กำลังมีความสุข";
        cat.src = "assets/cat/idle.png";
    }
}

// ข้อความพูดของแมว
function speak(message) {
    document.getElementById("speech").textContent = message;
}

// ลูบหัว
function petCat() {
    pet.happiness = clamp(pet.happiness + 10);
    pet.bond = clamp(pet.bond + 5);

    speak("งื้ออ ชอบจังเลย ❤️");
    document.getElementById("cat").src =
        "assets/cat/love.png";

    updateUI();
}

// เล่นกับแมว
function playCat() {
    if (pet.energy < 15) {
        speak("ง่วงแล้ว ขอพักก่อนนะ...");
        return;
    }

    pet.happiness = clamp(pet.happiness + 15);
    pet.energy = clamp(pet.energy - 12);
    pet.bond = clamp(pet.bond + 8);

    const cat = document.getElementById("cat");

    cat.src = "assets/cat/playing.png";
    cat.classList.add("playing");

    speak("เย้! สนุกจังเลย 🧶");

    updateUI();

    setTimeout(() => {
        cat.classList.remove("playing");
        updateMood();
    }, 1800);
}

// ให้อาหาร
function feedCat() {
    pet.happiness = clamp(pet.happiness + 8);
    pet.energy = clamp(pet.energy + 15);
    pet.bond = clamp(pet.bond + 3);

    speak("อร่อยมาก! ขออีกได้ไหม 🐟");

    document.getElementById("cat").src =
        "assets/cat/happy.png";

    updateUI();
}

// ============================
// WEATHER SYSTEM
// ============================

const weatherDescriptions = {
    0: ["ท้องฟ้าแจ่มใส", "☀️"],
    1: ["แดดออกเล็กน้อย", "🌤️"],
    2: ["มีเมฆบางส่วน", "⛅"],
    3: ["เมฆมาก", "☁️"],
    45: ["มีหมอก", "🌫️"],
    48: ["มีหมอก", "🌫️"],
    51: ["ฝนปรอย", "🌦️"],
    53: ["ฝนปรอย", "🌦️"],
    55: ["ฝนปรอยหนัก", "🌧️"],
    61: ["ฝนตก", "🌧️"],
    63: ["ฝนตกปานกลาง", "🌧️"],
    65: ["ฝนตกหนัก", "⛈️"],
    80: ["ฝนตกเป็นช่วง", "🌦️"],
    81: ["ฝนตกเป็นช่วง", "🌧️"],
    82: ["ฝนตกหนักเป็นช่วง", "⛈️"],
    95: ["พายุฝนฟ้าคะนอง", "⛈️"],
    96: ["พายุฝนฟ้าคะนอง", "⛈️"],
    99: ["พายุฝนฟ้าคะนอง", "⛈️"]
};

async function getWeather(latitude, longitude) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather API error");
        }

        const data = await response.json();

        const temperature = data.current.temperature_2m;
        weatherCode = data.current.weather_code;

        const description =
            weatherDescriptions[weatherCode] ||
            ["สภาพอากาศทั่วไป", "🌤️"];

        document.getElementById("temperature").textContent =
            temperature + "°C";

        document.getElementById("weatherText").textContent =
            description[0];

        document.getElementById("weatherIcon").textContent =
            description[1];

        updateMood();

    } catch (error) {
        document.getElementById("weatherText").textContent =
            "ไม่สามารถโหลดอากาศได้";
    }
}

// ขออนุญาตใช้ตำแหน่ง
function loadWeather() {
    if (!navigator.geolocation) {
        document.getElementById("weatherText").textContent =
            "เบราว์เซอร์ไม่รองรับ GPS";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            getWeather(
                position.coords.latitude,
                position.coords.longitude
            );
        },
        () => {
            document.getElementById("weatherText").textContent =
                "กรุณาอนุญาตตำแหน่งเพื่อดูอากาศ";
        },
        {
            enableHighAccuracy: false,
            timeout: 10000
        }
    );
}

// ============================
// PASSAGE OF TIME
// ============================

// ค่อย ๆ ลดสถานะเมื่อเวลาผ่านไป
setInterval(() => {
    pet.happiness = clamp(pet.happiness - 1);
    pet.energy = clamp(pet.energy - 1);
    updateUI();
}, 60000);

// เริ่มต้นระบบ
updateUI();
loadWeather();

// อัปเดตอากาศทุก 15 นาที
setInterval(loadWeather, 15 * 60 * 1000);
