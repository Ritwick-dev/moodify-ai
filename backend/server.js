const express = require("express");
const axios = require("axios");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// 🔑 Replace these with your actual credentials
const CLIENT_ID = "ead38cbf448e4c8e8c0df61065e5b7ea";
const CLIENT_SECRET = "353a1d468bd04b31aad1640e35ecf790";

// 📁 DATA FILE
const DATA_FILE = "./data.json";

// 🧠 READ DATA
function readData() {
    if (!fs.existsSync(DATA_FILE)) {
        return { likedArtists: [], dislikedArtists: [] };
    }
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

// 🧠 WRITE DATA
function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 🎧 Get Spotify Access Token
async function getToken() {
    const response = await axios.post(
        "https://accounts.spotify.com/api/token",
        "grant_type=client_credentials",
        {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization:
                    "Basic " +
                    Buffer.from(CLIENT_ID + ":" + CLIENT_SECRET).toString("base64"),
            },
        }
    );

    return response.data.access_token;
}


// 🎵 SEARCH ROUTE
app.get("/search", async (req, res) => {
    try {
        const token = await getToken();
        let query = req.query.q || "popular songs";



        const data = readData();

        // 🔥 Only boost liked artists if simple query
        if (data.likedArtists.length > 0 && !req.query.q.includes(" ")) {
            query += " " + data.likedArtists.slice(0, 2).join(" ");
        }

        const response = await axios.get(
            `https://api.spotify.com/v1/search?q=${query}&type=track&limit=10`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        let songs = response.data.tracks.items;

        // 🔥 SAFE FETCH FULL TRACK DETAILS (NO CRASH)
        try {
            const trackIds = songs
                .map(song => song.id)
                .filter(id => id)        // remove invalid ids
                .slice(0, 10)            // Spotify safe limit
                .join(",");

            if (trackIds.length > 0) {
                const fullTracksRes = await axios.get(
                    `https://api.spotify.com/v1/tracks?ids=${trackIds}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                songs = fullTracksRes.data.tracks;

                console.log("✅ Full track data fetched");
                console.log("🎵 Preview check:", songs[0]?.preview_url);
            } else {
                console.log("⚠️ No valid track IDs found");
            }

        } catch (err) {
            console.log("⚠️ Failed to fetch full track data, using original songs");
        }


        // 🔥 DEBUG
        console.log("Total songs:", songs.length);

        // 🔥 FILTER PREVIEW SONGS
        const previewSongs = songs.filter(song => song.preview_url);

        console.log("Preview songs:", previewSongs.length);

        // ✅ USE preview songs ONLY IF AVAILABLE
        if (previewSongs.length > 0) {
            songs = previewSongs;
        } else {
            console.log("⚠️ No preview songs found, using normal songs");
        }

        // 🔥 REMOVE DISLIKED ARTISTS
        songs = songs.filter(song => {
            const artist = song.artists[0]?.name || "";
            return !data.dislikedArtists.includes(artist);
        });

        // 🔥 PRIORITIZE LIKED ARTISTS
        songs.sort((a, b) => {
            const aLiked = data.likedArtists.includes(a.artists[0]?.name);
            const bLiked = data.likedArtists.includes(b.artists[0]?.name);
            return bLiked - aLiked;
        });

        // 🔥 FINAL DEBUG
        console.log("Final songs count:", songs.length);
        console.log("Sample song:", songs[0]?.name, songs[0]?.preview_url);
        console.log("🔥 RAW SONG OBJECT:", songs[0]);
        console.log("🔥 RAW PREVIEW VALUE:", songs[0]?.preview_url);

        // 🔥 RETURN SAFE DATA (INCLUDING preview_url)
        const cleanSongs = songs.slice(0, 5).map(song => ({
            name: song.name,
            preview_url: song.preview_url !== undefined ? song.preview_url : null, // 🔥 FORCE NULL
            artists: song.artists || [],
            album: song.album || {},
            external_urls: song.external_urls || {}
        }));

        res.json(cleanSongs);

    }catch (err) {
        console.error("🔥 FULL BACKEND ERROR:", err.response?.data || err.message);
        res.status(500).json({ error: err.message });
    }
});

// 🧠 GET USER DATA
app.get("/data", (req, res) => {
    const data = readData();
    res.json(data);
});

// 🧠 SAVE FEEDBACK
app.post("/feedback", (req, res) => {
    const { type, artist } = req.body;

    const data = readData();

    // ❤️ LIKE
    if (type === "like") {
        data.dislikedArtists = data.dislikedArtists.filter(a => a !== artist);

        if (!data.likedArtists.includes(artist)) {
            data.likedArtists.push(artist);
        }
    }

    // 🤍 UNLIKE
    if (type === "unlike") {
        data.likedArtists = data.likedArtists.filter(a => a !== artist);
    }

    // 👎 DISLIKE
    if (type === "dislike") {
        data.likedArtists = data.likedArtists.filter(a => a !== artist);

        if (!data.dislikedArtists.includes(artist)) {
            data.dislikedArtists.push(artist);
        }
    }

    writeData(data);

    res.json({ message: "Feedback saved", data });
});

// 🚀 START SERVER
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});