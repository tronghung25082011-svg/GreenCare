/**
 * GreenCare – Node.js / Express Backend Server
 * Chế độ Tiết Kiệm Chi Phí (Cost-Saving & Free-Tier Mode)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const COST_SAVING_MODE = process.env.COST_SAVING_MODE !== 'false';
const USE_FREE_TIER_ONLY = process.env.USE_FREE_TIER_ONLY !== 'false';
const MAX_DAILY_AI_REQUESTS = parseInt(process.env.MAX_DAILY_AI_REQUESTS || '25', 10);

const CACHE_FILE = path.join(__dirname, 'cache.json');
const USAGE_FILE = path.join(__dirname, 'usage.json');
// Thư viện cây và bệnh là dữ liệu chung trên máy chủ; vườn cá nhân vẫn nằm ở localStorage từng trình duyệt.
const SHARED_PLANT_LIBRARY_FILE = path.join(__dirname, 'shared-plant-library.json');
const SHARED_DISEASE_LIBRARY_FILE = path.join(__dirname, 'shared-disease-library.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Helper: Cache Store
function getCacheStore() {
    if (fs.existsSync(CACHE_FILE)) {
        try {
            return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
        } catch (e) {}
    }
    return {};
}

function saveCacheStore(store) {
    try {
        fs.writeFileSync(CACHE_FILE, JSON.stringify(store, null, 2), 'utf8');
    } catch (e) {}
}

function readJsonArray(file) {
    try { const value = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(value) ? value : []; }
    catch (e) { return []; }
}
function writeJsonArray(file, value) {
    fs.writeFileSync(file, JSON.stringify(value, null, 2), 'utf8');
}

// Helper: Daily Usage
function getDailyUsage() {
    const today = new Date().toISOString().split('T')[0];
    if (fs.existsSync(USAGE_FILE)) {
        try {
            const u = JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8'));
            if (u.date === today) return u;
        } catch (e) {}
    }
    return { date: today, count: 0, max: MAX_DAILY_AI_REQUESTS };
}

function incrementDailyUsage() {
    const u = getDailyUsage();
    u.count += 1;
    try {
        fs.writeFileSync(USAGE_FILE, JSON.stringify(u, null, 2), 'utf8');
    } catch (e) {}
    return u;
}

// Health & Status endpoint (Zero AI cost)
app.get('/api/status', (req, res) => {
    const usage = getDailyUsage();
    const cache = getCacheStore();
    res.json({
        online: true,
        hasApiKey: Boolean(GEMINI_API_KEY && GEMINI_API_KEY.length > 10),
        port: PORT,
        model: GEMINI_MODEL,
        costSavingMode: COST_SAVING_MODE,
        useFreeTierOnly: USE_FREE_TIER_ONLY,
        dailyUsage: {
            date: usage.date,
            count: usage.count,
            max: MAX_DAILY_AI_REQUESTS,
            remaining: Math.max(0, MAX_DAILY_AI_REQUESTS - usage.count),
            percent: Math.round((usage.count / MAX_DAILY_AI_REQUESTS) * 100)
        },
        cacheCount: Object.keys(cache).length,
        features: ["Google Search Grounding", "Smart Cache", "Quota Limiter", "Free Tier Only"]
    });
});

// Cache list endpoint
app.get('/api/cache', (req, res) => {
    const cache = getCacheStore();
    const list = Object.keys(cache).map(k => ({
        key: k,
        plantName: cache[k].report?.plantName,
        avatar: cache[k].report?.avatar,
        savedAt: cache[k].timestamp
    }));
    res.json({ success: true, cachedPlants: list });
});

// Shared reference libraries. These endpoints intentionally do NOT store personal gardens.
app.get('/api/shared/plant-library', (req, res) => {
    res.json({ success: true, records: readJsonArray(SHARED_PLANT_LIBRARY_FILE) });
});
app.put('/api/shared/plant-library', (req, res) => {
    const records = req.body?.records;
    if (!Array.isArray(records) || records.length > 10000) return res.status(400).json({ success: false, message: 'Danh sách cây không hợp lệ.' });
    const valid = records.every(p => p && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.stage === 'string' && typeof p.source === 'string');
    if (!valid) return res.status(400).json({ success: false, message: 'Mỗi hồ sơ cây cần có ID, tên, giai đoạn và nguồn dữ liệu.' });
    try { writeJsonArray(SHARED_PLANT_LIBRARY_FILE, records); res.json({ success: true, count: records.length }); }
    catch (e) { res.status(500).json({ success: false, message: 'Không thể lưu thư viện cây trên máy chủ.' }); }
});
app.get('/api/shared/disease-library', (req, res) => {
    res.json({ success: true, records: readJsonArray(SHARED_DISEASE_LIBRARY_FILE) });
});
app.put('/api/shared/disease-library', (req, res) => {
    const records = req.body?.records;
    if (!Array.isArray(records) || records.length > 5000) return res.status(400).json({ success: false, message: 'Danh sách bệnh không hợp lệ.' });
    const valid = records.every(d => d && typeof d.id === 'string' && typeof d.title === 'string' && typeof d.target === 'string' && typeof d.symptoms === 'string' && typeof d.remedy === 'string');
    if (!valid) return res.status(400).json({ success: false, message: 'Mỗi bệnh cần có tên, cây bị ảnh hưởng, triệu chứng và biện pháp.' });
    try { writeJsonArray(SHARED_DISEASE_LIBRARY_FILE, records); res.json({ success: true, count: records.length }); }
    catch (e) { res.status(500).json({ success: false, message: 'Không thể lưu thư viện bệnh trên máy chủ.' }); }
});

// AI Advisor endpoint with Cost-Saving, Caching & Quota Protection
app.post('/api/advisor', async (req, res) => {
    const { plantName, growthStage, env, soil, region, forceRefresh } = req.body;

    if (!plantName) {
        return res.status(400).json({ success: false, message: 'Thiếu tên cây trồng.' });
    }

    // 1. SMART CACHE CHECK (0 cost / 0 API call)
    const rawKey = `${plantName}_${growthStage}_${env}_${soil}_${region}`.toLowerCase();
    const cacheKey = rawKey.replace(/[^a-zA-Z0-9_]/g, '_');
    const cacheStore = getCacheStore();

    if (!forceRefresh && cacheStore[cacheKey]) {
        console.log(`[Cache HIT] Phục vụ kết quả từ bộ nhớ đệm cho "${plantName}" (0đ)`);
        return res.json({
            success: true,
            cached: true,
            cacheKey,
            savedAt: cacheStore[cacheKey].timestamp,
            report: cacheStore[cacheKey].report,
            groundingMetadata: cacheStore[cacheKey].groundingMetadata,
            notice: 'Kết quả được tải từ Bộ Nhớ Đệm (Tiết kiệm 100% chi phí API)'
        });
    }

    // 2. CHECK API KEY
    if (!GEMINI_API_KEY || GEMINI_API_KEY.length < 10) {
        return res.json({
            success: false,
            code: 'API_KEY_REQUIRED',
            message: 'Chưa cấu hình GEMINI_API_KEY trong file .env trên máy chủ.'
        });
    }

    // 3. DAILY QUOTA LIMIT
    const usage = getDailyUsage();
    if (COST_SAVING_MODE && usage.count >= MAX_DAILY_AI_REQUESTS) {
        return res.json({
            success: false,
            code: 'DAILY_QUOTA_EXCEEDED',
            message: `Hôm nay bạn đã sử dụng hết ${MAX_DAILY_AI_REQUESTS} lượt tra cứu miễn phí theo cấu hình tiết kiệm. Hệ thống không tự động bật thanh toán hay nâng gói có phí.`,
            usage
        });
    }

    // 4. CALL GEMINI API WITH GOOGLE SEARCH GROUNDING
    const systemPrompt = `
Bạn là Chuyên gia Cố vấn Nông nghiệp & Thực vật học Việt Nam. Hãy sử dụng công cụ tìm kiếm Google Search để tra cứu các tài liệu khoa học, quy trình kỹ thuật chính thống từ: Học viện Nông nghiệp Việt Nam (VNUA), Viện Khoa học Kỹ thuật Nông nghiệp Miền Nam (IAS), Viện Cây Lương thực & Thực phẩm (FCRI), Viện Nghiên cứu Rau quả (FAVRI), Cục Trồng trọt.

YÊU CẦU ĐẦU VÀO:
- Tên cây trồng: ${plantName}
- Giai đoạn sinh trưởng: ${growthStage}
- Môi trường canh tác: ${env}
- Loại đất/giá thể: ${soil}
- Khu vực địa lý/Khí hậu: ${region}

YÊU CẦU BẮT BUỘC VỀ NỘI DUNG VÀ KIỂM CHỨNG:
1. Nhiệt độ thích hợp, độ ẩm đất, độ ẩm không khí, nhu cầu ánh sáng, thông gió, lượng nước & tần suất tưới.
2. Hướng dẫn chăm sóc chuyên sâu theo giai đoạn sinh trưởng đã cho.
3. Rủi ro, bệnh hại thường gặp khi điều kiện môi trường sai lệch (kèm triệu chứng & cách khắc phục).
4. Phân biệt rõ:
   - Thông tin được tài liệu khoa học xác nhận (Verified Facts).
   - Nhận định và khuyến nghị của AI (AI Synthesis & Advice).
5. Phân tích sự khác biệt giữa các nguồn nếu có và giải thích điều kiện áp dụng.
6. Tuyệt đối không bịa đặt nguồn hoặc số liệu.

Hãy xuất kết quả dưới dạng JSON hợp lệ theo cấu trúc chuẩn.
`;

    const requestBody = {
        contents: [{ parts: [{ text: systemPrompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4096
        }
    };

    try {
        const fetch = globalThis.fetch || (await import('node-fetch')).default;
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

        const apiRes = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        if (apiRes.status === 429) {
            return res.json({
                success: false,
                code: 'GOOGLE_QUOTA_EXCEEDED',
                message: 'API đã hết hạn mức miễn phí từ Google (HTTP 429: Too Many Requests / Quota Exceeded). Hệ thống tuân thủ nguyên tắc KHÔNG giả lập kết quả.'
            });
        }

        if (!apiRes.ok) {
            const errBody = await apiRes.text();
            throw new Error(`Gemini API Error (${apiRes.status}): ${errBody}`);
        }

        const data = await apiRes.json();
        const candidate = data.candidates?.[0];
        const rawText = candidate?.content?.parts?.[0]?.text || '';
        const groundingMeta = candidate?.groundingMetadata || null;

        let cleanJson = rawText;
        if (cleanJson.includes('```json')) {
            cleanJson = cleanJson.split('```json')[1].split('```')[0];
        } else if (cleanJson.includes('```')) {
            cleanJson = cleanJson.split('```')[1].split('```')[0];
        }

        const parsedReport = JSON.parse(cleanJson.trim());

        // Attach live sources
        if (groundingMeta && groundingMeta.groundingChunks) {
            const liveSources = [];
            groundingMeta.groundingChunks.forEach((chunk, i) => {
                if (chunk.web && chunk.web.uri) {
                    liveSources.push({
                        id: String(i + 1),
                        title: chunk.web.title || 'Tài liệu tìm kiếm trực tuyến',
                        org: 'Google Search Grounding',
                        url: chunk.web.uri,
                        date: 'Thời gian thực'
                    });
                }
            });
            if (liveSources.length > 0) {
                parsedReport.verification.sources = liveSources;
            }
        }

        // Increment daily usage
        const newUsage = incrementDailyUsage();

        // Save to cache
        cacheStore[cacheKey] = {
            report: parsedReport,
            groundingMetadata: groundingMeta,
            timestamp: new Date().toISOString()
        };
        saveCacheStore(cacheStore);

        res.json({
            success: true,
            cached: false,
            usage: newUsage,
            report: parsedReport,
            groundingMetadata: groundingMeta
        });

    } catch (err) {
        console.error('Lỗi khi gọi Gemini Search Grounding:', err.message);
        res.json({
            success: false,
            code: 'API_ERROR',
            message: err.message
        });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`GreenCare server running in Cost-Saving Mode at http://localhost:${PORT}`);
});
