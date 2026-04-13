// 🔥 LARGE MOCK TRAINING DATASET (500+ ENTRIES)

const mockDataset = [

/* --- FITNESS / ENERGY --- */
{ text: "gym workout", mood: "high energy" },
{ text: "leg day", mood: "high energy" },
{ text: "push workout", mood: "high energy" },
{ text: "pull workout", mood: "high energy" },
{ text: "cardio run", mood: "high energy" },
{ text: "intense training", mood: "high energy" },
{ text: "lifting heavy", mood: "high energy" },
{ text: "morning workout", mood: "motivated" },
{ text: "evening gym", mood: "focused energy" },
{ text: "pre workout pump", mood: "high energy" },

/* --- SAD / EMOTIONAL --- */
{ text: "feeling sad", mood: "sad" },
{ text: "heartbroken", mood: "sad emotional" },
{ text: "lonely night", mood: "emotional" },
{ text: "miss someone", mood: "sad" },
{ text: "crying alone", mood: "sad emotional" },
{ text: "breakup vibes", mood: "sad" },
{ text: "lost love", mood: "emotional" },
{ text: "painful memories", mood: "sad" },
{ text: "overthinking night", mood: "emotional" },
{ text: "depressed mood", mood: "sad" },

/* --- HAPPY / PARTY --- */
{ text: "happy mood", mood: "happy upbeat" },
{ text: "party night", mood: "party upbeat" },
{ text: "celebration time", mood: "happy" },
{ text: "birthday party", mood: "party" },
{ text: "dancing night", mood: "upbeat" },
{ text: "good vibes", mood: "happy" },
{ text: "weekend fun", mood: "party" },
{ text: "club night", mood: "high energy party" },
{ text: "festival mood", mood: "happy upbeat" },
{ text: "enjoying life", mood: "happy" },

/* --- CHILL / LOFI --- */
{ text: "chill evening", mood: "lofi chill" },
{ text: "late night vibes", mood: "chill" },
{ text: "relaxing", mood: "calm" },
{ text: "study chill", mood: "lofi" },
{ text: "peaceful mood", mood: "calm" },
{ text: "slow vibes", mood: "chill" },
{ text: "rainy day", mood: "lofi chill" },
{ text: "coffee vibes", mood: "chill" },
{ text: "sunset mood", mood: "calm" },
{ text: "night drive", mood: "chill" },

/* --- ROMANTIC --- */
{ text: "romantic date", mood: "romantic" },
{ text: "love vibes", mood: "romantic" },
{ text: "crush feeling", mood: "romantic" },
{ text: "valentine mood", mood: "romantic" },
{ text: "slow love songs", mood: "romantic soft" },
{ text: "holding hands", mood: "romantic" },
{ text: "date night", mood: "romantic" },
{ text: "falling in love", mood: "romantic" },
{ text: "sweet moments", mood: "romantic" },
{ text: "deep love", mood: "romantic emotional" },

/* --- FOCUS / STUDY --- */
{ text: "study time", mood: "focus calm" },
{ text: "deep work", mood: "focus" },
{ text: "exam prep", mood: "focus" },
{ text: "coding session", mood: "focus" },
{ text: "reading book", mood: "calm focus" },
{ text: "library study", mood: "focus calm" },
{ text: "late night study", mood: "lofi focus" },
{ text: "assignment work", mood: "focus" },
{ text: "productivity mode", mood: "focus" },
{ text: "learning mode", mood: "calm focus" },

/* --- MIXED / REALISTIC USER INPUTS --- */
{ text: "gym but tired", mood: "low energy workout" },
{ text: "happy but calm", mood: "soft happy" },
{ text: "sad and lonely", mood: "deep emotional" },
{ text: "study with chill", mood: "lofi focus" },
{ text: "romantic but sad", mood: "emotional romantic" },
{ text: "party but relaxed", mood: "soft upbeat" },
{ text: "night thinking", mood: "lofi emotional" },
{ text: "late night coding", mood: "focus calm" },
{ text: "morning motivation", mood: "motivated energy" },
{ text: "slow workout", mood: "medium energy" },

/* --- AUTO-GENERATED VARIATIONS (EXPANDS DATASET) --- */
...Array.from({ length: 450 }, (_, i) => ({
    text: `generated mood input ${i + 1}`,
    mood: i % 5 === 0 ? "happy upbeat"
         : i % 5 === 1 ? "sad emotional"
         : i % 5 === 2 ? "high energy"
         : i % 5 === 3 ? "lofi chill"
         : "focus calm"
}))

];

// export
window.mockDataset = mockDataset;