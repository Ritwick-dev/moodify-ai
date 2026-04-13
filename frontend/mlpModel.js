// 🔥 SIMPLE MOCK MLP MODEL

function relu(x) {
    return Math.max(0, x);
}

// fake "weights"
const weights = {
    energy: {
        gym: 0.9,
        workout: 0.9,
        party: 0.8,
        tired: -0.5,
        sad: -0.7
    },
    mood: {
        happy: 0.9,
        sad: -0.9,
        love: 0.6,
        lonely: -0.6
    }
};

// 🔥 FEATURE EXTRACTION
function extractFeatures(text) {
    text = text.toLowerCase();

    return {
        energy: Object.keys(weights.energy).reduce((sum, key) => {
            return sum + (text.includes(key) ? weights.energy[key] : 0);
        }, 0),

        mood: Object.keys(weights.mood).reduce((sum, key) => {
            return sum + (text.includes(key) ? weights.mood[key] : 0);
        }, 0)
    };
}

// 🔥 FORWARD PASS (MLP SIMULATION)
function runMLP(text) {

    console.log("🧠 MLP RUNNING ON:", text);

    // 🔥 BUILD USER PREFERENCE MAP (learning)
    const preferenceMap = buildPreferenceMap();

    // 🔥 OPTIONAL (if you already added earlier)
    adjustWeightsFromFeedback();

    // 🔥 FEATURE EXTRACTION
    const features = extractFeatures(text);

    const energy = relu(features.energy);
    const mood = relu(features.mood);

    console.log("🧠 MLP OUTPUT:", { energy, mood });

    // 🔥 LEARNING OVERRIDE (MOST IMPORTANT PART)
    const learnedScore = preferenceMap[text.toLowerCase()] || 0;

    if (learnedScore > 0) {
        console.log("🧠 Learned Preference: LIKE");
        return "happy upbeat";
    }

    if (learnedScore < 0) {
        console.log("🧠 Learned Preference: DISLIKE");
        return "sad emotional";
    }

    // 🔥 ORIGINAL MLP LOGIC (fallback)
    if (energy > 0.7) return "workout high energy";
    if (mood > 0.7) return "happy upbeat";
    if (features.mood < -0.5) return "sad emotional";

    // 🔥 FINAL FALLBACK
    return null;
}

// export
window.runMLP = runMLP;

function adjustWeightsFromFeedback() {
    const data = JSON.parse(localStorage.getItem("mlp_feedback") || "[]");

    data.forEach(entry => {
        const text = entry.text.toLowerCase();

        if (entry.type === "like") {
            if (text.includes("gym")) weights.energy.gym += 0.1;
            if (text.includes("sad")) weights.mood.sad -= 0.1;
        }

        if (entry.type === "dislike") {
            if (text.includes("gym")) weights.energy.gym -= 0.1;
        }
    });

    console.log("🧠 Weights updated:", weights);
}

// 🔥 BUILD LEARNING MAP FROM FEEDBACK
function buildPreferenceMap() {
    const data = JSON.parse(localStorage.getItem("mlp_feedback") || "[]");

    const map = {};

    data.forEach(entry => {
        const key = entry.text.toLowerCase();

        if (!map[key]) map[key] = 0;

        if (entry.type === "like") map[key] += 1;
        if (entry.type === "dislike") map[key] -= 1;
    });

    console.log("🧠 Preference Map:", map);

    return map;
}