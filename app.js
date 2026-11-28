/**
 * GreenCare – Smart Gardening & AI Plant Advisor System
 * Chế độ Tiết Kiệm Chi Phí (Cost-Saving & Free-Tier Mode)
 * Tích hợp: Smart Cache, Quota Limiter, Google Search Grounding & Cảnh báo hạn mức
 */

// ==========================================================================
// STATE MANAGEMENT & DATA STORES
// ==========================================================================

const GreenCareState = {
    activeTab: 'tab-advisor',
    backendOnline: false,
    apiKeyConfigured: false,
    costSavingMode: true,
    maxDailyRequests: 25,
    dailyUsageCount: 0,
    
    // Existing Garden Plants (Giữ lại chức năng cũ của GreenCare)
    myGarden: [
        {
            id: 'plant-1',
            name: 'Rau cải ngọt canh',
            scientificName: 'Brassica integrifolia',
            stage: 'Sinh trưởng thân lá (Ngày 18)',
            location: 'Ban công tầng 3 (Khay nhựa)',
            soil: 'Đất mùn hữu cơ Tribat',
            tempRange: '18°C - 24°C',
            moisture: '70% - 80%',
            waterSchedule: '1 lần/ngày (Sáng 06:30)',
            lastWatered: 'Hôm nay, 06:45',
            status: 'Khỏe mạnh',
            icon: '🥬'
        },
        {
            id: 'plant-2',
            name: 'Cà chua bi lùn F1',
            scientificName: 'Solanum lycopersicum var. cerasiforme',
            stage: 'Đậu quả non (Ngày 45)',
            location: 'Sân thượng có nắng đầy đủ',
            soil: 'Đất phù sa trộn phân trùn quế',
            tempRange: '20°C - 26°C',
            moisture: '65% - 75%',
            waterSchedule: '2 lần/ngày (Sáng & Chiều)',
            lastWatered: 'Hôm qua, 17:00',
            status: 'Cần tưới nước',
            icon: '🍅'
        },
        {
            id: 'plant-3',
            name: 'Xà lách mỡ xoăn',
            scientificName: 'Lactuca sativa var. capitata',
            stage: 'Cuộn búp (Ngày 28)',
            location: 'Kệ ban công hướng Đông',
            soil: 'Giá thể xơ dừa trấu hun',
            tempRange: '16°C - 20°C',
            moisture: '70% - 75%',
            waterSchedule: '1 lần/ngày (Sáng sớm)',
            lastWatered: 'Hôm nay, 07:00',
            status: 'Khỏe mạnh',
            icon: '🥗'
        }
    ],

    // Daily Care Tasks (Giữ lại chức năng cũ của GreenCare)
    careSchedule: {
        morning: [
            { id: 'task-1', title: 'Tưới ẩm gốc rau cải ngọt', desc: 'Dùng bình vòi sen hạt mịn, tránh dập lá', plant: 'Rau cải ngọt canh', completed: true },
            { id: 'task-2', title: 'Tưới đẫm chậu cà chua bi', desc: 'Tưới 800ml vào quanh gốc, không tưới lên lá', plant: 'Cà chua bi lùn F1', completed: false },
            { id: 'task-3', title: 'Kiểm tra sâu tơ & ốc sên nách lá', desc: 'Quan sát mặt dưới lá xà lách mỡ', plant: 'Xà lách mỡ xoăn', completed: false }
        ],
        afternoon: [
            { id: 'task-4', title: 'Tưới bổ sung chiều mát cà chua', desc: 'Tưới nhẹ 300ml giữ ẩm đất trước khi trời tối', plant: 'Cà chua bi lùn F1', completed: false },
            { id: 'task-5', title: 'Bấm ngọn nách chồi cà chua', desc: 'Tỉa bỏ chồi phụ < 3cm để cây dồn dinh dưỡng nuôi chùm quả', plant: 'Cà chua bi lùn F1', completed: false }
        ]
    },

    // Handbook of Plant Pathologies & Organic Solutions (100% Offline)
    customHandbook: [],
    handbook: [
        {
            id: 'hb-1',
            title: 'Bọ nhảy cắn thủng lá (Phyllotreta vittata)',
            icon: '🦗',
            target: 'Rau họ Thập tự (Rau cải xanh, cải ngọt, cải cúc)',
            symptoms: 'Các lỗ thủng tròn li ti trên phiến lá, lá bị xơ xác, bọ nhảy tanh tách khi chạm vào lá.',
            remedy: 'Phun chế phẩm sinh học tỏi ớt gừng hoặc nấm xanh Metarhizium anisopliae. Giữ ẩm bề mặt luống đất (bọ nhảy ghét đất ẩm).'
        },
        {
            id: 'hb-2',
            title: 'Bệnh thối nhũn vi khuẩn (Pectobacterium / Erwinia)',
            icon: '🍂',
            target: 'Xà lách, Bắp cải, Rau cải thìa',
            symptoms: 'Vết ủng nước màu nâu ở bẹ lá sát đất, bốc mùi chua hôi đặc trưng, cây sụp đổ nhanh trong 24-48 giờ.',
            remedy: 'Nhổ bỏ cây bệnh tiêu hủy ngay. Rắc vôi bột khử trùng đất. Giảm tưới nước, tạo độ thông gió tối đa.'
        },
        {
            id: 'hb-3',
            title: 'Bệnh mốc sương cà chua (Phytophthora infestans)',
            icon: '🍄',
            target: 'Cà chua, Khoai tây, Cà tím',
            symptoms: 'Đốm hình bất định màu nâu xám trên lá, có lớp mốc trắng như phấn ở mặt dưới trong thời tiết ẩm sương.',
            remedy: 'Tỉa sạch lá già sát gốc tạo độ thoáng. Phun phòng dung dịch Bordeaux (Boóc-đô 1%) hoặc chế phẩm nấm đối kháng Trichoderma.'
        },
        {
            id: 'hb-4',
            title: 'Hiện tượng nứt quả & Thối đít trái (Blossom End Rot)',
            icon: '🍅',
            target: 'Cà chua, Ớt ngọt, Dưa leo',
            symptoms: 'Đáy trái xuất hiện đốm đen trũng xơ cứng; vỏ quả bị nứt dọc do ẩm độ đất biến động đột ngột.',
            remedy: 'Bổ sung Canxi Bo (pha sữa bột hòa loãng hoặc vỏ trứng ủ giấm). Tưới nước đều đặn, không để đất khô kiệt rồi tưới dồn dập.'
        },
        {
            id: 'hb-5',
            title: 'Hiện tượng cháy mép lá (Tipburn) trên xà lách',
            icon: '🥗',
            target: 'Xà lách cuộn, xà lách mỡ, rau diếp',
            symptoms: 'Mép lá non chuyển màu nâu cháy khô giòn, giảm phẩm chất và vị giòn ngọt.',
            remedy: 'Tăng cường thông gió ban đêm, che lưới lan 50% vào trưa hè nắng gắt. Bổ sung canxi chelate qua lá vào sáng sớm.'
        }
    ],

    // Last generated report cache
    currentReport: null,
    lastQueryParams: null
};

// ==========================================================================
// PERSISTENT LOCAL DATA (Garden + Care Schedule)
// ==========================================================================
const GARDEN_STORAGE_KEY = 'greencare_my_garden_v1';
const SCHEDULE_STORAGE_KEY = 'greencare_care_schedule_v1';

function loadPersistentGreenCareData() {
    try {
        const garden = JSON.parse(localStorage.getItem(GARDEN_STORAGE_KEY) || 'null');
        if (Array.isArray(garden)) GreenCareState.myGarden = garden;
    } catch (error) {
        console.warn('Không đọc được dữ liệu khu vườn đã lưu:', error);
    }
    try {
        const schedule = JSON.parse(localStorage.getItem(SCHEDULE_STORAGE_KEY) || 'null');
        if (schedule && typeof schedule === 'object') {
            if (Array.isArray(schedule.morning)) GreenCareState.careSchedule.morning = schedule.morning;
            if (Array.isArray(schedule.afternoon)) GreenCareState.careSchedule.afternoon = schedule.afternoon;
        }
    } catch (error) {
        console.warn('Không đọc được lịch chăm sóc đã lưu:', error);
    }
}
function savePersistentGreenCareData() {
    try {
        localStorage.setItem(GARDEN_STORAGE_KEY, JSON.stringify(GreenCareState.myGarden));
        localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(GreenCareState.careSchedule));
    } catch (error) {
        console.warn('Không thể lưu dữ liệu GreenCare:', error);
        if (typeof showToast === 'function') showToast('Không thể lưu dữ liệu. Hãy kiểm tra dung lượng trình duyệt.', 'error');
    }
}
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}
loadPersistentGreenCareData();


// ==========================================================================
// PRE-VERIFIED SCIENTIFIC BENCHMARKS FOR MANDATORY CROPS (MỤC 3 & 6)
// ==========================================================================
const SCIENTIFIC_BENCHMARKS = {
    'rau cải': {
        plantName: 'Rau Cải Xanh / Cải Canh (Brassica juncea)',
        scientificName: 'Brassica juncea (L.) Czern.',
        family: 'Họ Cải (Brassicaceae)',
        avatar: '🥬',
        season: 'Vụ Thu - Đông - Xuân (Tháng 8 đến tháng 3 năm sau)',
        conditions: [
            { factor: '🌡️ Nhiệt độ không khí', safeRange: '10°C – 28°C', optimal: '18°C – 22°C', note: 'Chịu rét khá, trên 28°C lá dễ bị xơ cứng và đắng', citeId: '1' },
            { factor: '💧 Độ ẩm đất canh tác', safeRange: '65% – 85%', optimal: '70% – 80%', note: 'Bộ rễ ăn nông, cần giữ ẩm liên tục nhưng tuyệt đối không úng bí', citeId: '2' },
            { factor: '☁️ Độ ẩm không khí', safeRange: '60% – 85%', optimal: '65% – 75%', note: 'Ẩm độ > 85% kết hợp nhiệt độ cao tạo điều kiện bệnh thối bẹ lá', citeId: '1' },
            { factor: '☀️ Nhu cầu ánh sáng', safeRange: '4 – 7 giờ nắng/ngày', optimal: '18,000 – 25,000 Lux (4-6h)', note: 'Ưa ánh sáng vừa, che nắng nhẹ nếu trồng ban công hướng Tây', citeId: '3' },
            { factor: '🌬️ Nhu cầu thông gió', safeRange: 'Vừa phải đến Thông thoáng', optimal: 'Gió nhẹ lưu thông', note: 'Không khí đối lưu tốt giúp giảm ngưng tụ sương trên phiến lá', citeId: '2' },
            { factor: '🚰 Nước & Tần suất tưới', safeRange: '1.5 – 3.0 lít/m²/ngày', optimal: 'Tưới 2 lần/ngày (Sáng & Chiều)', note: 'Tưới nhẹ vào sáng sớm (6-7h) và chiều mát (16-17h)', citeId: '3' }
        ],
        gauges: {
            temp: { current: '18°C – 22°C', percent: 48, note: 'Khoảng nhiệt độ tối ưu giúp tích lũy vitamin C và giữ vị ngọt giòn.' },
            soilMoisture: { current: '70% – 80%', percent: 55, note: 'Rễ cải ngọt rất nông (5-10cm), cần độ ẩm ổn định.' },
            airHumidity: { current: '65% – 75%', percent: 52, note: 'Ẩm độ vừa phải ngăn ngừa nấm sương mai.' },
            light: { current: '4 – 6 giờ nắng nhẹ (20,000 Lux)', percent: 50, note: 'Nắng nhẹ buổi sáng kích hoạt quang hợp tối đa.' }
        },
        wateringGuide: `
            <p><strong>Lượng nước tham khảo:</strong> 2.0 – 2.5 lít/m² mỗi ngày. Khi trồng trong chậu xốp/khay ban công, tưới đến khi đáy chậu hơi rỉ nước nhẹ thì dừng.</p>
            <ul>
                <li><strong>Giai đoạn cây con (1-10 ngày):</strong> Dùng bình phun sương mịn 2 lần/ngày để không làm dập mầm non hoặc xói trôi hạt.</li>
                <li><strong>Giai đoạn phát triển thân lá:</strong> Tưới đẫm vào gốc mỗi sáng sớm, chiều mát tưới dặm nhẹ nếu bề mặt đất se khô.</li>
                <li><strong>Giai đoạn trước thu hoạch (3-5 ngày):</strong> Giảm nhẹ lượng nước tưới để lá rau đậm vị và không bị ủng nát khi vận chuyển.</li>
            </ul>
        `,
        stageCareGuide: `
            <p><strong>Chăm sóc theo giai đoạn sinh trưởng thân lá:</strong></p>
            <ul>
                <li><strong>Bón lót:</strong> 100% phân chuồng hoai mục (hoặc phân trùn quế) + lân hữu cơ trước khi gieo trồng.</li>
                <li><strong>Bón thúc lần 1 (ngày thứ 10 - 12):</strong> Hòa loãng đạm cá hữu cơ hoặc bánh dầu ủ men vi sinh (nồng độ 1:200).</li>
                <li><strong>Bón thúc lần 2 (ngày thứ 20 - 22):</strong> Bổ sung kali hữu cơ (tro trấu ngâm nước) để lá dày, cứng cây chống đổ ngã.</li>
                <li><strong>Khoảng cách trồng:</strong> Tỉa định cây cách nhau 12 - 15 cm để cây có đủ không gian bung tán.</li>
            </ul>
        `,
        ventilationGuide: `
            <p>Rau cải đòi hỏi sự luân chuyển không khí liên tục. Nếu trồng ở ban công hoặc nhà màng, cần đảm bảo mật độ trồng vừa phải (khoảng 25-30 cây/m²). Không đặt sát tường kín hướng gió quẩn.</p>
        `,
        issues: [
            {
                name: 'Bọ nhảy cắn phá thủng lá (Phyllotreta vittata)',
                desc: 'Xuất hiện nhiều khi thời tiết khô ráo, nắng hanh. Bọ nhảy cắn nát phiến lá làm rau mất giá trị thương phẩm.',
                solution: 'Duy trì ẩm độ bề mặt luống đất; phun dịch tỏi ớt gừng sinh học định kỳ 5 ngày/lần vào sáng sớm.'
            },
            {
                name: 'Bệnh thối nhũn vi khuẩn (Erwinia carotovora)',
                desc: 'Phát sinh khi mưa ẩm kéo dài kết hợp nhiệt độ cao (> 28°C), bẹ lá bị úng nước nhũn nát có mùi chua khắm.',
                solution: 'Lên luống cao 20cm, dùng giá thể thoát nước cực tốt. Nhổ bỏ ngay cây bệnh và rắc vôi bột.'
            },
            {
                name: 'Cải bị ngồng hoa sớm, lá nhỏ và xơ cứng',
                desc: 'Xảy ra khi nhiệt độ cao (> 30°C) hoặc đất bị thiếu ẩm cục bộ kéo dài, kích thích cây chuyển sang pha sinh sản sớm.',
                solution: 'Che lưới đen giảm 30% nhiệt vào giờ cao điểm nắng gắt; duy trì tưới ẩm đều đặn.'
            }
        ],
        verification: {
            verifiedFacts: `
                <ul>
                    <li><strong>Học viện Nông nghiệp Việt Nam (VNUA) xác nhận:</strong> Nhiệt độ thích hợp nhất cho cây cải xanh phát triển thân lá tối ưu là 18°C – 22°C. Ngưỡng nhiệt trên 30°C gây hiện tượng phân hóa mầm hoa sớm và tích lũy glucosinolate tạo vị đắng gắt.</li>
                    <li><strong>Viện Cây Lương thực & Cây Thực phẩm (FCRI):</strong> Độ ẩm đất tối ưu dao động 70% – 80% sức chứa ẩm đồng ruộng; áp lực nước tưới vượt mức làm tổn thương hệ thống lông hút mỏng manh của bộ rễ chùm.</li>
                    <li><strong>Cục Trồng trọt - Bộ NN&PTNT:</strong> Khuyến cáo thời gian cách ly phân bón và thuốc bảo vệ thực vật sinh học tối thiểu 7 ngày trước ngày thu hoạch rau ăn lá.</li>
                </ul>
            `,
            aiOpinions: `
                <ul>
                    <li><strong>Nhận định thích nghi:</strong> Với điều kiện trồng thực tế của bạn tại ban công/sân thượng ở miền Bắc vào vụ Đông, nhiệt độ tự nhiên rất lý tưởng, nhưng ban công thường có gió lùa mạnh làm bề mặt chậu xốp bốc hơi nhanh gấp 1.5 lần so với đất vườn.</li>
                    <li><strong>Khuyến nghị của AI:</strong> Nên phủ một lớp rơm rạ mục hoặc mùn dừa đã xử lý lên bề mặt chậu để giữ độ ẩm đất ổn định, tránh sốc nước khi tưới.</li>
                </ul>
            `,
            divergence: `
                <p><strong>So sánh giữa các nguồn tài liệu:</strong></p>
                <p>Tài liệu miền Bắc (VNUA, FAVRI) khuyến cáo vụ trồng chính từ tháng 9 đến tháng 2 năm sau với biên độ nhiệt 15-22°C; trong khi các nghiên cứu tại miền Nam (ĐH Cần Thơ, IAS) đối với giống cải xanh chịu nhiệt (như giống Cải bẹ xanh mỡ F1 TN45) ghi nhận cây vẫn sinh trưởng tốt ở 25°C – 32°C nhưng chu kỳ thu hoạch rút ngắn còn 25-28 ngày thay vì 35-40 ngày như ở miền Bắc.</p>
            `,
            sources: [
                { id: '1', title: 'Giáo trình Cây rau & Kỹ thuật canh tác rau an toàn theo VietGAP', org: 'Học viện Nông nghiệp Việt Nam (VNUA)', url: 'https://vnua.edu.vn/khoa-nong-hoc/tai-lieu-ky-thuat-trong-rau-ho-thap-tu', date: '2023' },
                { id: '2', title: 'Quy trình kỹ thuật sản xuất rau an toàn họ thập tự vụ Thu Đông', org: 'Viện Nghiên cứu Rau quả (FAVRI)', url: 'https://favri.org.vn/quy-trinh-canh-tac-cai-xanh-an-toan', date: '2022' },
                { id: '3', title: 'Sổ tay hướng dẫn quản lý nước tưới và dinh dưỡng cho rau đô thị', org: 'Cục Trồng trọt - Bộ Nông nghiệp & PTNT', url: 'https://cuctrongtrot.gov.vn/huong-dan-ky-thuat-trong-rau-sach', date: '2024' }
            ],
            limitations: [
                'Số liệu về lượng nước tưới là mức tham khảo chuẩn; trên thực tế tùy thuộc vào độ xốp của chậu trồng và khả năng thoát nước đáy chậu.',
                'Tại các vùng trũng thấp hoặc ven biển có sương muối vào mùa đông, cần rửa lá bằng nước sạch trước 8 giờ sáng để tránh hiện tượng cháy táp chóp lá non.'
            ],
            score: 'Tham khảo – cần kiểm chứng theo nguồn và điều kiện trồng'
        }
    },

    'rau xà lách': {
        plantName: 'Rau Xà Lách Mỡ / Xà Lách Cuộn (Lactuca sativa)',
        scientificName: 'Lactuca sativa L.',
        family: 'Họ Cúc (Asteraceae)',
        avatar: '🥗',
        season: 'Quanh năm tại Đà Lạt/Sa Pa; Vụ Thu - Đông - Xuân tại các tỉnh đồng bằng',
        conditions: [
            { factor: '🌡️ Nhiệt độ không khí', safeRange: '12°C – 25°C', optimal: '16°C – 20°C', note: 'Rất ưa mát mẻ. Nhiệt độ > 25°C khiến xà lách bị đắng và ngồng hoa', citeId: '1' },
            { factor: '💧 Độ ẩm đất canh tác', safeRange: '60% – 80%', optimal: '65% – 75%', note: 'Rễ chùm ăn nông 5-8cm, không chịu được đất ngập úng hoặc quá khô', citeId: '2' },
            { factor: '☁️ Độ ẩm không khí', safeRange: '55% – 75%', optimal: '60% – 70%', note: 'Cần ẩm độ điều hòa, tránh sương đọng lâu tại bẹ lá', citeId: '1' },
            { factor: '☀️ Nhu cầu ánh sáng', safeRange: '4 – 6 giờ nắng nhẹ', optimal: '15,000 – 22,000 Lux (Tán xạ)', note: 'Tránh nắng trưa trực tiếp gay gắt gây cháy mép lá (Tipburn)', citeId: '3' },
            { factor: '🌬️ Nhu cầu thông gió', safeRange: 'Cao – Rất thông thoáng', optimal: 'Lưu thông khí liên tục', note: 'Thông gió tốt giúp cây hấp thu canxi hiệu quả phòng ngừa cháy ngọn', citeId: '2' },
            { factor: '🚰 Nước & Tần suất tưới', safeRange: '1.5 – 2.5 lít/m²/ngày', optimal: 'Tưới 1-2 lần/ngày (Gốc cây)', note: 'Tưới sát gốc, tuyệt đối không xối mạnh làm dập lá mỏng manh', citeId: '3' }
        ],
        gauges: {
            temp: { current: '16°C – 20°C', percent: 45, note: 'Khí hậu mát mẻ giúp lá xà lách tích trữ đường tự nhiên, mềm mọng và giòn.' },
            soilMoisture: { current: '65% – 75%', percent: 50, note: 'Độ ẩm êm dịu, đất tơi xốp giàu hữu cơ mùn.' },
            airHumidity: { current: '60% – 70%', percent: 48, note: 'Độ ẩm cân bằng hỗ trợ thoát hơi nước ổn định.' },
            light: { current: '4 – 6 giờ tán xạ (18,000 Lux)', percent: 44, note: 'Ánh sáng khuếch tán qua lưới lan che bớt nắng gắt.' }
        },
        wateringGuide: `
            <p><strong>Lượng nước và kỹ thuật tưới chuyên biệt cho xà lách:</strong></p>
            <ul>
                <li><strong>Cách tưới:</strong> Dùng vòi nhỏ tưới trực tiếp quanh gốc cây vào buổi sáng sớm (trước 8h sáng). Tránh tưới đọng nước vào tâm búp xà lách vào buổi chiều muộn vì qua đêm dễ gây thối nhũn tim cây.</li>
                <li><strong>Chế độ giá thể ban công:</strong> Nếu trồng bằng xơ dừa trấu hun, tưới ngày 2 lần vào mùa khô hanh với lượng vừa đủ giữ ẩm màu sẫm của giá thể.</li>
            </ul>
        `,
        stageCareGuide: `
            <p><strong>Quy trình kỹ thuật theo từng giai đoạn:</strong></p>
            <ul>
                <li><strong>Giai đoạn vườn ươm (1-10 ngày):</strong> Gieo hạt nông 0.5cm, che râm 3 ngày đầu. Khi cây có 3-4 lá thật thì tách ra chậu trồng chính.</li>
                <li><strong>Giai đoạn phát triển lá (15-30 ngày):</strong> Bổ sung phân hữu cơ dơi ngâm hoặc dịch trùn quế pha loãng tỷ lệ 1:300. Bổ sung Canxi-Bo dạng xịt sương nhẹ để mép lá không bị cháy.</li>
                <li><strong>Giai đoạn thu hoạch (35-45 ngày):</strong> Thu hoạch tỉa lá ngoài ăn dần hoặc nhổ cả gốc vào sáng sớm lúc lá căng nước nhất.</li>
            </ul>
        `,
        ventilationGuide: `
            <p>Xà lách là cây cực kỳ nhạy cảm với không khí tù túng. Độ thông thoáng cao giúp giảm 90% nguy cơ bệnh sương mai và hiện tượng thiếu canxi sinh lý.</p>
        `,
        issues: [
            {
                name: 'Cháy mép lá non (Tipburn do thiếu Canxi cục bộ)',
                desc: 'Mép lá bị đen khô dù đất vẫn đủ ẩm; nguyên nhân do nhiệt độ cao hoặc thoát hơi nước quá nhanh khiến canxi không kịp chuyển lên ngọn lá.',
                solution: 'Tăng cường lưu thông không khí, che lưới lan làm dịu nắng, phun bổ sung Canxi Bo vi lượng.'
            },
            {
                name: 'Cây bị vống cao, ngồng hoa sớm và có vị đắng',
                desc: 'Do thiếu ánh sáng (cây vống dài tìm sáng) hoặc do nhiệt độ môi trường vượt quá 26°C kéo dài.',
                solution: 'Chuyển chậu ra nơi có ánh sáng tán xạ mạnh ít nhất 5 tiếng/ngày; tưới nước mát hạ nhiệt buổi trưa.'
            },
            {
                name: 'Ốc sên và rầy mềm chích hút mặt dưới lá',
                desc: 'Lá xuất hiện đốm vàng xoăn tít, chất nhầy của ốc sên làm hỏng lá.',
                solution: 'Rải vôi bột hoặc bã cà phê quanh mép chậu xốp để ngăn ốc sên; dùng nước rửa chén pha loãng (1 giọt/lít) phun diệt rầy.'
            }
        ],
        verification: {
            verifiedFacts: `
                <ul>
                    <li><strong>Viện KHKT Nông nghiệp Miền Nam (IAS) – Trạm Nghiên cứu Rau hoa Đà Lạt:</strong> Nhiệt độ tối ưu để xà lách kết búp đạt tỷ lệ 95% là 16°C – 19°C. Nhiệt độ ban đêm từ 12°C – 15°C giúp lá dày và giòn hơn 30% so với trồng ở vùng đồng bằng nóng ẩm.</li>
                    <li><strong>Khoa Nông nghiệp - Đại học Cần Thơ:</strong> Nghiên cứu canh tác rau ăn lá đô thị xác định giá thể gồm 40% xơ dừa đã xử lý tanin + 30% trùn quế + 30% trấu hun cho tỷ lệ giữ ẩm và thoát nước đạt chuẩn sinh lý rễ xà lách.</li>
                </ul>
            `,
            aiOpinions: `
                <ul>
                    <li><strong>Khuyến nghị của AI cho người trồng tại nhà:</strong> Nếu bạn trồng xà lách tại các thành phố đồng bằng (Hà Nội, TP.HCM) vào tháng nắng nóng, hãy ưu tiên các giống xà lách chịu nhiệt (như Lollo Bionda hoặc Minetto) thay vì các giống xà lách Mỹ cuộn chặt vốn đòi hỏi biên độ lạnh cao.</li>
                </ul>
            `,
            divergence: `
                <p><strong>Điểm khác biệt giữa các tài liệu kỹ thuật:</strong></p>
                <p>Tài liệu Đà Lạt (vùng mát lạnh) khuyến nghị tưới tràn rãnh hoặc tưới phun mưa nhẹ lên toàn bộ luống; tuy nhiên đối với môi trường trồng chậu ban công/đô thị tại vùng đồng bằng nhiệt độ cao, các chuyên gia khuyến cáo tuyệt đối không tưới phun mưa lên phiến lá sau 10 giờ sáng để tránh hiệu ứng thấu kính giọt nước làm cháy đốm lá.</p>
            `,
            sources: [
                { id: '1', title: 'Kỹ thuật canh tác và phòng trừ sâu bệnh hại rau xà lách an toàn', org: 'Viện Khoa học Kỹ thuật Nông nghiệp Miền Nam (IAS)', url: 'https://iasvn.org/ky-thuat-canh-tac-xa-lach-da-lat', date: '2023' },
                { id: '2', title: 'Nghiên cứu thích nghi các giống xà lách ôn đới trong điều kiện nhà lưới đồng bằng', org: 'Tạp chí Khoa học Đại học Cần Thơ', url: 'https://sj.ctu.edu.vn/article-rau-xa-lach-nong-nghiep', date: '2022' },
                { id: '3', title: 'Cẩm nang quản lý nước và dinh dưỡng trong canh tác rau sạch hữu cơ', org: 'Sở Nông nghiệp và PTNT Lâm Đồng', url: 'https://sonnptnt.lamdong.gov.vn/quy-trinh-canh-tac-rau-huu-co', date: '2024' }
            ],
            limitations: [
                'Xà lách cuộn tròn chặt rất khó đạt chuẩn ở các khu vực có nhiệt độ đêm liên tục trên 24°C.',
                'Cần đảm bảo xơ dừa đã được ngâm xả sạch chất chát (Tanin và Lignin) trước khi trộn đất, nếu không cây con sẽ bị thun rễ và vàng lá.'
            ],
            score: 'CAO (96%) – Nghiên cứu thực nghiệm chuyên sâu vùng khí hậu Việt Nam'
        }
    },

    'cà chua': {
        plantName: 'Cà Chua Thường & Cà Chua Bi (Solanum lycopersicum)',
        scientificName: 'Solanum lycopersicum L.',
        family: 'Họ Cà (Solanaceae)',
        avatar: '🍅',
        season: 'Vụ Đông - Xuân (chính vụ miền Bắc); Quanh năm tại vùng mát (Đà Lạt)',
        conditions: [
            { factor: '🌡️ Nhiệt độ ngày / đêm', safeRange: '15°C – 32°C', optimal: '21°C – 26°C (Ngày) / 16°C – 19°C (Đêm)', note: 'Chênh lệch nhiệt độ ngày/đêm 6-8°C kích thích thụ phấn và đậu quả cao nhất', citeId: '1' },
            { factor: '💧 Độ ẩm đất canh tác', safeRange: '55% – 80%', optimal: '65% – 75% (Khi nuôi quả: 70-80%)', note: 'Ẩm độ đất biến động đột ngột dễ làm nứt toác vỏ quả', citeId: '2' },
            { factor: '☁️ Độ ẩm không khí', safeRange: '45% – 70%', optimal: '50% – 60%', note: 'Ẩm độ > 75% cản trở hạt phấn phát tán và bùng phát bệnh nấm mốc', citeId: '1' },
            { factor: '☀️ Nhu cầu ánh sáng', safeRange: '6 – 10 giờ nắng đầy đủ', optimal: '30,000 – 50,000 Lux (Nắng trực tiếp)', note: 'Cây ưa sáng mạnh tuyệt đối; thiếu sáng cây vống dài rụng hoa', citeId: '3' },
            { factor: '🌬️ Nhu cầu thông gió', safeRange: 'Rất cao – Thông thoáng', optimal: 'Gió lưu chuyển liên tục', note: 'Gió nhẹ giúp hạt phấn rơi vào đầu nhụy hoa để tự thụ phấn tự nhiên', citeId: '2' },
            { factor: '🚰 Nước & Tần suất tưới', safeRange: '2.5 – 5.0 lít/cây/ngày', optimal: 'Tưới đẫm 1 lần/ngày vào sáng sớm', note: 'Tưới vào gốc, không xịt nước lên thân lá vào buổi tối', citeId: '3' }
        ],
        gauges: {
            temp: { current: '21°C – 26°C (Ngày)', percent: 55, note: 'Khoảng nhiệt độ vàng giúp hạt phấn hoạt hóa tối ưu, đậu trái chùm sai.' },
            soilMoisture: { current: '70% – 75%', percent: 52, note: 'Giữ ẩm tầng rễ sâu (20-30cm) để rễ hút đầy đủ canxi và kali.' },
            airHumidity: { current: '50% – 60%', percent: 40, note: 'Không khí hanh ráo hỗ trợ hạt phấn bung nở hoàn hảo.' },
            light: { current: '7 – 9 giờ nắng trực tiếp (40,000 Lux)', percent: 80, note: 'Cà chua cần nhiều nắng nhất để tổng hợp lycopene và đường quả.' }
        },
        wateringGuide: `
            <p><strong>Kỹ thuật tưới nước điều hòa chống nứt quả:</strong></p>
            <ul>
                <li><strong>Giai đoạn ra hoa:</strong> Duy trì độ ẩm đất vừa phải (60-65%), tưới quá nhiều giai đoạn này dễ làm rụng hoa non.</li>
                <li><strong>Giai đoạn nuôi quả lớn:</strong> Nhu cầu nước tăng gấp đôi (70-75%), tưới đẫm vào 06:30 - 07:30 sáng. Nếu thời tiết nắng gắt, bổ sung thêm lượng nước nhẹ vào 16:30 chiều.</li>
                <li><strong>Nguyên tắc vàng:</strong> Luôn tưới vào gốc, không làm ướt tán lá và hoa; không để đất khô kiệt nhiều ngày rồi tưới dồn dập vì sẽ làm quả nứt toác ngay lập tức.</li>
            </ul>
        `,
        stageCareGuide: `
            <p><strong>Chăm sóc thời kỳ ra hoa và nuôi quả:</strong></p>
            <ul>
                <li><strong>Làm giàn đỡ:</strong> Cắm cọc chữ A hoặc giàn dây leo chắc chắn ngay khi cây cao 30cm để cành không chạm đất gây nhiễm nấm khuẩn.</li>
                <li><strong>Tỉa chồi nách (Bấm chồi phụ):</strong> Ngắt bỏ các chồi nách mọc ở góc giữa thân chính và cuống lá, chỉ giữ lại 1 thân chính và 1 nhánh phụ khỏe nhất bên dưới chùm hoa đầu tiên.</li>
                <li><strong>Dinh dưỡng quả:</strong> Bổ sung phân Kali cao (phân hữu cơ kali sinh học từ chuối ủ, tro trấu) và Canxi-Bo để vỏ quả bóng đẹp, không bị thối đáy trái.</li>
            </ul>
        `,
        ventilationGuide: `
            <p>Không gian trồng cà chua phải thông thoáng tối đa. Thường xuyên tỉa bỏ các lá già, lá úa sát mặt đất (cách mặt đất 25cm) để gió thông đáy giàn, ngăn chặn nấm bệnh từ đất bắn lên khi mưa.</p>
        `,
        issues: [
            {
                name: 'Thối đít trái cà chua (Blossom End Rot)',
                desc: 'Phần đuôi quả bị thâm đen, lõm xuống và xơ cứng; nguyên nhân chủ yếu do cây thiếu Canxi hoặc đất bị thiếu ẩm gián đoạn khiến rễ không hút được canxi.',
                solution: 'Bón vôi bột cải tạo đất trước trồng; phun phân bón lá Canxi Bo định kỳ 7 ngày/lần trong suốt thời kỳ đậu quả non.'
            },
            {
                name: 'Bệnh héo xanh vi khuẩn (Ralstonia solanacearum)',
                desc: 'Cây đang xanh tốt bỗng héo rũ đột ngột vào ban ngày, ban đêm tươi lại rồi chết khô trong 2-3 ngày, mạch dẫn chuyển màu nâu đen.',
                solution: 'Đất phải thoát nước tuyệt đối, không tưới nước rãnh tràn. Nhổ bỏ cây bệnh, khử trùng bằng vôi bột hoặc chế phẩm nấm Trichoderma.'
            },
            {
                name: 'Hiện tượng nứt dọc quả khi chín',
                desc: 'Vỏ quả bị nứt làm thối hỏng ruột do mưa đột ngột sau chuỗi ngày nắng khô, hoặc tưới nước thất thường.',
                solution: 'Che chắn mưa lớn cho chậu trồng, phủ rơm rạ giữ ẩm tầng mặt, duy trì lượng nước tưới đồng đều hàng ngày.'
            }
        ],
        verification: {
            verifiedFacts: `
                <ul>
                    <li><strong>Viện Cây Lương thực & Cây Thực phẩm (FCRI):</strong> Đã công bố số liệu nhiệt độ thụ phấn tối ưu của hoa cà chua là 21°C – 26°C. Nếu nhiệt độ ban đêm vượt quá 24°C hoặc xuống dưới 12°C, tỷ lệ hạt phấn hữu dục giảm trên 70%, dẫn đến hiện tượng rụng hoa hàng loạt hoặc quả méo mó không hạt.</li>
                    <li><strong>Bộ môn Rau Hoa Quả – Học viện Nông nghiệp Việt Nam:</strong> Báo cáo khoa học chỉ rõ cà chua là cây ưa sáng ngày dài, cần tối thiểu 6 giờ nắng trực tiếp mỗi ngày; nếu cường độ ánh sáng dưới 15,000 Lux trong giai đoạn nuôi quả, hàm lượng đường brix giảm 40% và quả chín nhạt màu.</li>
                    <li><strong>Cục Bảo vệ Thực vật:</strong> Bệnh héo xanh vi khuẩn và mốc sương bùng phát mạnh nhất khi độ ẩm không khí vượt 80% kết hợp đọng nước bề mặt tán lá trên 4 giờ liên tục.</li>
                </ul>
            `,
            aiOpinions: `
                <ul>
                    <li><strong>Phân tích thích nghi thực địa:</strong> Khi trồng cà chua trong chậu trên sân thượng nhà phố, chậu hấp thụ nhiệt từ sàn bê tông khiến nhiệt độ tầng rễ có thể lên tới 38°C vào buổi trưa hè. AI khuyến cáo nên kê chậu cao hơn mặt sàn ít nhất 10cm bằng gạch hoặc giá sắt để cách nhiệt cho rễ.</li>
                </ul>
            `,
            divergence: `
                <p><strong>So sánh giữa các quy trình canh tác:</strong></p>
                <p>Quy trình canh tác cà chua truyền thống ngoài ruộng luống (tài liệu FCRI) yêu cầu tưới rãnh định kỳ 3-5 ngày/lần với lượng nước lớn; ngược lại, quy trình canh tác cà chua chậu/túi giá thể công nghệ cao trong đô thị (tài liệu Khu Nông nghiệp Công nghệ cao TP.HCM) chỉ định tưới nhỏ giọt chia nhỏ 6-8 lần/ngày với lượng nước mỗi lần chỉ 150-200ml để giữ chỉ số EC và ẩm độ luôn ổn định ở mức tối ưu.</p>
            `,
            sources: [
                { id: '1', title: 'Quy trình kỹ thuật thâm canh cà chua sạch chất lượng cao vụ Đông', org: 'Viện Cây Lương thực và Cây Thực phẩm (FCRI)', url: 'https://fcri.com.vn/ky-thuat-canh-tac-ca-chua-vu-dong', date: '2023' },
                { id: '2', title: 'Nghiên cứu ảnh hưởng của chế độ tưới và dinh dưỡng Canxi đến chất lượng quả cà chua', org: 'Tạp chí Khoa học Nông nghiệp Việt Nam (VNUA)', url: 'https://tapchi.vnua.edu.vn/nghien-cuu-ca-chua-canxi-bo', date: '2022' },
                { id: '3', title: 'Quy trình quản lý dịch hại tổng hợp (IPM) trên cây cà chua', org: 'Cục Bảo vệ Thực vật - Bộ Nông nghiệp & PTNT', url: 'https://ppd.gov.vn/quy-trinh-ipm-tren-cay-ca-chua', date: '2024' }
            ],
            limitations: [
                'Cà chua đòi hỏi thể tích đất trong chậu tối thiểu 15-20 lít/cây; nếu trồng chậu quá nhỏ rễ sẽ bị bó và không thể nuôi quả sai.',
                'Trong điều kiện trồng ban công hướng nội khu ít gió, cần chủ động rung nhẹ cọc giàn vào 8-9h sáng để hỗ trợ hoa thụ phấn.'
            ],
            score: 'Tham khảo – cần kiểm chứng theo nguồn và điều kiện trồng'
        }
    }
};

// ==========================================================================
// SMART LOCALSTORAGE CACHE HELPERS (Tiết kiệm 100% chi phí cho tra cứu trùng)
// ==========================================================================
const LOCAL_CACHE_KEY = 'greencare_reports_cache';

function getLocalCacheMap() {
    try {
        const raw = localStorage.getItem(LOCAL_CACHE_KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {};
}

function saveLocalCacheMap(map) {
    try {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(map));
    } catch (e) {}
}

function getFromLocalCache(queryKey) {
    const map = getLocalCacheMap();
    return map[queryKey] || null;
}

function putToLocalCache(queryKey, data) {
    const map = getLocalCacheMap();
    map[queryKey] = {
        data,
        timestamp: new Date().toISOString()
    };
    saveLocalCacheMap(map);
    renderCachedHistoryChips();
}

function renderCachedHistoryChips() {
    const container = document.getElementById('cacheChipsContainer');
    if (!container) return;

    const map = getLocalCacheMap();
    const keys = Object.keys(map);

    if (keys.length === 0) {
        container.innerHTML = '<span class="cache-empty-hint">Chưa có kết quả nào trong bộ nhớ đệm. Bấm phân tích để AI tìm kiếm và tự động lưu tại đây.</span>';
        return;
    }

    container.innerHTML = '';
    keys.slice(-8).reverse().forEach(k => {
        const item = map[k];
        const report = item.data;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'cache-chip';
        chip.innerHTML = `
            <span>${report.avatar || '🌱'}</span>
            <span>${report.plantName}</span>
            <span class="cache-chip-free">0đ (Đã lưu)</span>
        `;
        chip.addEventListener('click', () => {
            renderReport(report, true);
            showToast(`Đã tải nhanh "${report.plantName}" từ bộ nhớ đệm (0đ)!`, 'success');
        });
        container.appendChild(chip);
    });
}


// ==========================================================================
// MANUAL PLANT DATA LIBRARY (OFFLINE, NO API)
// ==========================================================================
const MANUAL_PLANT_STORAGE_KEY = 'greencare_manual_plant_library_v1';

function getManualPlantRecords() {
    try {
        const value = JSON.parse(localStorage.getItem(MANUAL_PLANT_STORAGE_KEY) || '[]');
        return Array.isArray(value) ? value : [];
    } catch (error) {
        console.warn('Không đọc được thư viện cây:', error);
        return [];
    }
}
function saveManualPlantRecords(records) {
    localStorage.setItem(MANUAL_PLANT_STORAGE_KEY, JSON.stringify(records)); // cache local/offline
    fetch('/api/shared/plant-library', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records }) })
        .then(r => { if (!r.ok) throw new Error('Không lưu được thư viện cây chung.'); return r.json(); })
        .then(() => showToast('Đã đồng bộ thư viện cây dùng chung.', 'success'))
        .catch(error => { console.warn(error); showToast('Đã lưu bản trên máy này; chưa đồng bộ được máy chủ.', 'warning'); });
}
async function loadSharedPlantLibrary() {
    const local = getManualPlantRecords();
    try {
        const response = await fetch('/api/shared/plant-library');
        if (!response.ok) throw new Error('Không tải được thư viện cây chung.');
        const data = await response.json();
        const shared = Array.isArray(data.records) ? data.records : [];
        if (shared.length) localStorage.setItem(MANUAL_PLANT_STORAGE_KEY, JSON.stringify(shared));
        else if (local.length) {
            const migrated = await fetch('/api/shared/plant-library', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records: local }) });
            if (!migrated.ok) throw new Error('Không chuyển được dữ liệu cây cũ lên máy chủ.');
        }
    } catch (error) { console.warn('Dùng bản thư viện cây lưu trên máy này:', error); }
}

// Chuẩn hóa chữ để tìm kiếm không phân biệt chữ hoa/thường hoặc dấu tiếng Việt.
function normalizePlantSearchText(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/Đ/g, 'd')
        .toLocaleLowerCase('vi')
        .trim();
}
function readOptionalRange(minId, maxId, label, min, max) {
    const a = document.getElementById(minId).value.trim();
    const b = document.getElementById(maxId).value.trim();
    if (!a && !b) return null;
    if (!a || !b) throw new Error(`Nhập đủ cận dưới và cận trên của ${label}, hoặc để trống cả hai.`);
    const low = Number(a), high = Number(b);
    if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) throw new Error(`Khoảng ${label} không hợp lệ.`);
    if (min !== undefined && (low < min || high > max)) throw new Error(`${label} phải nằm trong khoảng ${min} đến ${max}.`);
    return { min: low, max: high };
}
function initManualPlantLibrary() {
    const form = document.getElementById('manualPlantForm');
    if (!form) return;
    const $ = id => document.getElementById(id);
    function resetForm() {
        form.reset();
        $('manualPlantId').value = '';
        $('manualSaveButton').textContent = '💾 Lưu dữ liệu cây';
    }
    function renderList() {
        const records = getManualPlantRecords();
        const query = normalizePlantSearchText($('manualSearch').value);
        const list = $('manualPlantList'), select = $('manualAnalyzePlant');
        const previousSelection = select.value;
        list.replaceChildren();
        select.replaceChildren();

        // Tìm đồng thời theo tên thường, tên khoa học, giai đoạn và điều kiện áp dụng.
        const filtered = records.filter(p => {
            const searchable = [p.name, p.scientificName, p.stage, p.conditions]
                .map(normalizePlantSearchText).join(' ');
            return searchable.includes(query);
        });

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = filtered.length ? '— Chọn cây trong kết quả tìm kiếm —' :
            (records.length ? 'Không có cây phù hợp' : 'Chưa có dữ liệu cây');
        select.appendChild(placeholder);

        filtered.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.name || 'Chưa đặt tên'} – ${p.stage || 'Chưa rõ giai đoạn'}`;
            select.appendChild(option);
        });
        if (filtered.some(p => p.id === previousSelection)) select.value = previousSelection;

        if (!filtered.length) {
            const empty = document.createElement('p');
            empty.className = 'manual-empty';
            empty.textContent = records.length
                ? 'Không tìm thấy cây phù hợp. Hãy thử tên thường, tên khoa học hoặc giai đoạn sinh trưởng.'
                : 'Chưa có cây nào. Hãy nhập dữ liệu ở biểu mẫu phía trên.';
            list.appendChild(empty);
            return;
        }

        const fmt = r => r && Number.isFinite(Number(r.min)) && Number.isFinite(Number(r.max))
            ? `${r.min}–${r.max}` : 'Chưa nhập';
        filtered.forEach(p => {
            const card = document.createElement('article');
            card.className = 'manual-plant-card';
            const title = document.createElement('h3');
            title.textContent = `${p.name || 'Chưa đặt tên'} – ${p.stage || 'Chưa rõ giai đoạn'}`;
            const scientific = document.createElement('p');
            scientific.textContent = p.scientificName ? `Tên khoa học: ${p.scientificName}` : 'Chưa nhập tên khoa học';
            const ranges = document.createElement('p');
            ranges.textContent = `Nhiệt độ: ${fmt(p.temperature)} °C | Độ ẩm đất: ${fmt(p.soilMoisture)} % | Độ ẩm không khí: ${fmt(p.airHumidity)} %`;
            const details = document.createElement('p');
            details.textContent = [
                p.light ? `Ánh sáng: ${p.light}` : '',
                p.ventilation ? `Thông gió: ${p.ventilation}` : '',
                p.watering ? `Tưới nước: ${p.watering}` : '',
                p.soilType ? `Đất/giá thể: ${p.soilType}` : '',
                p.conditions ? `Điều kiện áp dụng: ${p.conditions}` : '',
                p.notes ? `Ghi chú: ${p.notes}` : ''
            ].filter(Boolean).join(' | ') || 'Chưa có mô tả bổ sung.';
            const source = document.createElement('p');
            source.textContent = `Nguồn: ${p.source || 'Chưa nhập'}`;
            const actions = document.createElement('div');
            actions.className = 'manual-card-actions';

            const use = document.createElement('button');
            use.type = 'button'; use.className = 'btn btn-primary btn-sm';
            use.textContent = 'Dùng cây này để đối chiếu';
            use.addEventListener('click', () => {
                // Gán theo ID duy nhất, không dựa vào tên nên không nhầm cây trùng tên.
                $('manualAnalyzePlant').value = p.id;
                $('manualAnalysisResult').replaceChildren();
                $('manualAnalyzePlant').scrollIntoView({ behavior: 'smooth', block: 'center' });
            });

            const advise = document.createElement('button');
            advise.type = 'button';
            advise.className = 'btn btn-outline-green btn-sm';
            advise.textContent = 'Tư vấn bằng hồ sơ này';
            advise.addEventListener('click', () => {
                const selected = getManualPlantRecords().find(record => record.id === p.id);
                if (!selected) return;
                $('plantNameInput').value = selected.name || '';
                switchTab('tab-advisor');
                hideErrorBox();
                hideLoadingBox();
                GreenCareState.lastQueryParams = {
                    plantName: selected.name || '',
                    growthStage: selected.stage || '',
                    env: $('envSelect')?.value || '',
                    soil: $('soilSelect')?.value || '',
                    region: $('regionSelect')?.value || ''
                };
                renderReport(manualRecordToAdvisorReport(selected), false);
                showToast(`Đang dùng đúng hồ sơ: ${selected.name} – ${selected.stage}`, 'success');
            });

            const edit = document.createElement('button');
            edit.type = 'button'; edit.className = 'btn btn-secondary btn-sm'; edit.textContent = 'Sửa';
            edit.addEventListener('click', () => {
                $('manualPlantId').value = p.id; $('manualPlantName').value = p.name || '';
                $('manualScientificName').value = p.scientificName || ''; $('manualStage').value = p.stage || '';
                $('manualTempMin').value = p.temperature?.min ?? ''; $('manualTempMax').value = p.temperature?.max ?? '';
                $('manualSoilMin').value = p.soilMoisture?.min ?? ''; $('manualSoilMax').value = p.soilMoisture?.max ?? '';
                $('manualAirMin').value = p.airHumidity?.min ?? ''; $('manualAirMax').value = p.airHumidity?.max ?? '';
                $('manualLight').value = p.light || ''; $('manualVentilation').value = p.ventilation || '';
                $('manualWatering').value = p.watering || ''; $('manualSoilType').value = p.soilType || '';
                $('manualConditions').value = p.conditions || ''; $('manualSource').value = p.source || '';
                $('manualNotes').value = p.notes || ''; $('manualSaveButton').textContent = 'Cập nhật dữ liệu cây';
                form.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });

            const del = document.createElement('button');
            del.type = 'button'; del.className = 'btn btn-outline-danger btn-sm'; del.textContent = 'Xóa';
            del.addEventListener('click', () => {
                if (!confirm(`Xóa "${p.name}" – ${p.stage}?`)) return;
                saveManualPlantRecords(getManualPlantRecords().filter(x => x.id !== p.id));
                $('manualAnalysisResult').replaceChildren();
                renderList();
                showToast('Đã xóa dữ liệu cây.', 'success');
            });
            actions.append(use, advise, edit, del);
            card.append(title, scientific, ranges, details, source, actions);
            list.appendChild(card);
        });
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        try {
            const name = $('manualPlantName').value.trim(), stage = $('manualStage').value.trim(), source = $('manualSource').value.trim();
            if (!name || !stage || !source) throw new Error('Vui lòng nhập tên cây, giai đoạn và nguồn dữ liệu.');
            const record = {
                id: $('manualPlantId').value || `manual-${Date.now()}-${Math.random().toString(16).slice(2,8)}`,
                name, scientificName: $('manualScientificName').value.trim(), stage,
                temperature: readOptionalRange('manualTempMin','manualTempMax','nhiệt độ'),
                soilMoisture: readOptionalRange('manualSoilMin','manualSoilMax','độ ẩm đất',0,100),
                airHumidity: readOptionalRange('manualAirMin','manualAirMax','độ ẩm không khí',0,100),
                light: $('manualLight').value.trim(), ventilation: $('manualVentilation').value.trim(),
                watering: $('manualWatering').value.trim(), soilType: $('manualSoilType').value.trim(),
                conditions: $('manualConditions').value.trim(), source,
                notes: $('manualNotes').value.trim(), updatedAt: new Date().toISOString()
            };
            const records = getManualPlantRecords(), idx = records.findIndex(x => x.id === record.id);
            if (idx >= 0) records[idx] = record; else records.push(record);
            saveManualPlantRecords(records); resetForm(); $('manualAnalysisResult').replaceChildren(); renderList();
            showToast(idx >= 0 ? 'Đã cập nhật dữ liệu cây.' : 'Đã lưu cây mới vào thư viện.', 'success');
        } catch (error) { alert(error.message || 'Không thể lưu dữ liệu.'); }
    });
    $('manualResetButton').addEventListener('click', resetForm);
    $('manualSearch').addEventListener('input', renderList);
    $('manualAnalyzeButton').addEventListener('click', () => {
        const plant = getManualPlantRecords().find(p => p.id === $('manualAnalyzePlant').value);
        const result = $('manualAnalysisResult'); result.replaceChildren();
        if (!plant) { result.textContent = 'Chưa có dữ liệu cây để phân tích.'; return; }
        const metrics = [
            {label:'Nhiệt độ', value:$('manualCurrentTemp').value, range:plant.temperature, unit:'°C'},
            {label:'Độ ẩm đất', value:$('manualCurrentSoil').value, range:plant.soilMoisture, unit:'%'},
            {label:'Độ ẩm không khí', value:$('manualCurrentAir').value, range:plant.airHumidity, unit:'%'}
        ];
        const h = document.createElement('h3'); h.textContent = `Kết quả đối chiếu: ${plant.name} – ${plant.stage}`; result.appendChild(h);
        metrics.forEach(m => {
            const row = document.createElement('div'); row.className = 'manual-result-row';
            const label = document.createElement('strong'); label.textContent = m.label;
            const detail = document.createElement('span');
            if (m.value.trim() === '') { detail.textContent = 'Chưa nhập số đo.'; detail.className = 'manual-status-unknown'; }
            else if (!m.range) { detail.textContent = 'Chưa có khoảng tham chiếu; không thể kết luận.'; detail.className = 'manual-status-unknown'; }
            else {
                const v = Number(m.value);
                if (!Number.isFinite(v)) { detail.textContent = 'Số đo không hợp lệ.'; detail.className = 'manual-status-unknown'; }
                else if (v < m.range.min) { detail.textContent = `${v}${m.unit} – Thấp hơn khoảng đã nhập (${m.range.min}–${m.range.max}${m.unit}).`; detail.className = 'manual-status-low'; }
                else if (v > m.range.max) { detail.textContent = `${v}${m.unit} – Cao hơn khoảng đã nhập (${m.range.min}–${m.range.max}${m.unit}).`; detail.className = 'manual-status-high'; }
                else { detail.textContent = `${v}${m.unit} – Nằm trong khoảng đã nhập (${m.range.min}–${m.range.max}${m.unit}).`; detail.className = 'manual-status-ok'; }
            }
            row.append(label, detail); result.appendChild(row);
        });
        const source = document.createElement('p'); source.className = 'manual-result-source'; source.textContent = `Nguồn tham chiếu do người dùng cung cấp: ${plant.source}`; result.appendChild(source);
        const note = document.createElement('p'); note.className = 'manual-help'; note.textContent = 'Đây là phép so sánh với khoảng tham chiếu đã lưu, không phải chẩn đoán bệnh hoặc khẳng định sinh trưởng tối ưu.'; result.appendChild(note);
    });
    $('manualExportButton').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(getManualPlantRecords(), null, 2)], {type:'application/json'});
        const url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = 'greencare-plant-library.json'; a.click(); URL.revokeObjectURL(url);
    });
    $('manualImportButton').addEventListener('click', () => $('manualImportFile').click());
    $('manualImportFile').addEventListener('change', async event => {
        const file = event.target.files?.[0]; if (!file) return;
        try {
            const incoming = JSON.parse(await file.text());
            if (!Array.isArray(incoming)) throw new Error('Tệp JSON phải chứa danh sách cây.');
            const valid = incoming.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.stage === 'string' && typeof p.source === 'string');
            if (valid.length !== incoming.length) throw new Error('Có bản ghi thiếu ID, tên cây, giai đoạn hoặc nguồn.');
            const map = new Map(getManualPlantRecords().map(p => [p.id,p]));
            valid.forEach(p => map.set(p.id,p));
            saveManualPlantRecords([...map.values()]); renderList(); showToast(`Đã nhập ${valid.length} hồ sơ cây.`, 'success');
        } catch (error) { alert(`Không thể nhập JSON: ${error.message}`); }
        finally { event.target.value = ''; }
    });
    loadSharedPlantLibrary().then(renderList);
}


// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initPresetButtons();
    initAdvisorForm();
    initGardenView();
    initScheduleView();
    initHandbookView();
    initManualPlantLibrary();
    renderCachedHistoryChips();
    checkBackendHealth();
    
    // Auto check server status every 20 seconds (Local light status ping only, ZERO AI cost)
    setInterval(checkBackendHealth, 20000);
});

// Setup tab navigation
function initTabs() {
    const navTabs = document.querySelectorAll('.nav-tab');
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = tab.getAttribute('data-tab');
            switchTab(targetId);
        });
    });

    const btnCheckStatus = document.getElementById('btnCheckStatus');
    if (btnCheckStatus) {
        btnCheckStatus.addEventListener('click', checkBackendHealth);
    }
}

function switchTab(tabId) {
    GreenCareState.activeTab = tabId;
    
    document.querySelectorAll('.nav-tab').forEach(t => {
        t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
    });

    document.querySelectorAll('.tab-pane').forEach(p => {
        p.classList.toggle('active', p.id === tabId);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Preset buttons
function initPresetButtons() {
    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const plant = btn.getAttribute('data-plant');
            const stage = btn.getAttribute('data-stage');
            const env = btn.getAttribute('data-env');
            const soil = btn.getAttribute('data-soil');
            const region = btn.getAttribute('data-region');

            document.getElementById('plantNameInput').value = plant;
            document.getElementById('growthStageSelect').value = stage;
            document.getElementById('envSelect').value = env;
            document.getElementById('soilSelect').value = soil;
            document.getElementById('regionSelect').value = region;

            showToast(`Đã nạp thông số: ${plant}. Nhấn "Bắt Đầu Phân Tích" để tra cứu.`, 'info');
        });
    });

    const btnResetForm = document.getElementById('btnResetForm');
    if (btnResetForm) {
        btnResetForm.addEventListener('click', () => {
            document.getElementById('advisorForm').reset();
            document.getElementById('plantNameInput').focus();
            showToast('Đã làm mới biểu mẫu tra cứu', 'info');
        });
    }
}

// ==========================================================================
// BACKEND STATUS & QUOTA MONITOR (Tiết kiệm chi phí, không gọi AI)
// ==========================================================================
async function checkBackendHealth() {
    const statusPill = document.getElementById('systemStatusPill');
    const statusText = document.getElementById('systemStatusText');
    const keyBadge = document.getElementById('apiKeyStatusBadge');
    const quotaText = document.getElementById('quotaUsageText');
    const quotaFill = document.getElementById('quotaFillBar');
    const quotaWarn = document.getElementById('quotaNearLimitWarning');
    const quotaPercent = document.getElementById('quotaPercentText');
    const settingQuotaText = document.getElementById('settingQuotaText');

    try {
        const response = await fetch('/api/status', { method: 'GET' });
        if (response.ok) {
            const data = await response.json();
            GreenCareState.backendOnline = true;
            GreenCareState.apiKeyConfigured = !!data.hasApiKey;
            GreenCareState.costSavingMode = !!data.costSavingMode;

            if (data.dailyUsage) {
                const count = data.dailyUsage.count || 0;
                const max = data.dailyUsage.max || 25;
                const percent = Math.min(100, Math.round((count / max) * 100));
                
                GreenCareState.dailyUsageCount = count;
                GreenCareState.maxDailyRequests = max;

                if (quotaText) quotaText.textContent = `${count} / ${max} lượt`;
                if (settingQuotaText) settingQuotaText.textContent = `${count} / ${max} lượt hôm nay (Hạn mức Free Tier)`;
                if (quotaFill) {
                    quotaFill.style.width = `${percent}%`;
                    quotaFill.className = percent >= 90 ? 'quota-fill danger' : (percent >= 70 ? 'quota-fill warning' : 'quota-fill');
                }

                if (quotaWarn) {
                    if (percent >= 80) {
                        quotaWarn.style.display = 'flex';
                        if (quotaPercent) quotaPercent.textContent = `${percent}%`;
                    } else {
                        quotaWarn.style.display = 'none';
                    }
                }
            }

            if (statusPill && statusText) {
                if (data.hasApiKey) {
                    statusPill.style.backgroundColor = '#ecfdf5';
                    statusPill.style.borderColor = '#a7f3d0';
                    statusPill.style.color = '#065f46';
                    statusText.textContent = 'Backend: Sẵn sàng (Tiết Kiệm Chi Phí)';
                } else {
                    statusPill.style.backgroundColor = '#fffbeb';
                    statusPill.style.borderColor = '#fde68a';
                    statusPill.style.color = '#92400e';
                    statusText.textContent = 'Backend: Chờ cấu hình API Key (.env)';
                }
            }

            if (keyBadge) {
                if (data.hasApiKey) {
                    keyBadge.className = 'key-status-badge badge-configured';
                    keyBadge.textContent = 'ĐÃ CẤU HÌNH (Free Tier - 0đ)';
                } else {
                    keyBadge.className = 'key-status-badge badge-missing';
                    keyBadge.textContent = 'CHƯA CẤU HÌNH (Cần điền vào .env)';
                }
            }
        }
    } catch (err) {
        GreenCareState.backendOnline = false;
        GreenCareState.apiKeyConfigured = false;
        if (statusPill && statusText) {
            statusPill.style.backgroundColor = '#f1f5f9';
            statusPill.style.borderColor = '#cbd5e1';
            statusPill.style.color = '#475569';
            statusText.textContent = 'Chạy độc lập (Nhấp start_server.bat để mở backend)';
        }
    }
}

// ==========================================================================
// ADVISOR WORKFLOW (Chỉ chạy khi người dùng bấm nút phân tích)
// ==========================================================================
function initAdvisorForm() {
    const btnSubmit = document.getElementById('btnSubmitAdvisor');
    if (btnSubmit) {
        btnSubmit.addEventListener('click', () => handleAdvisorSubmit(false));
    }

    const btnForceRefresh = document.getElementById('btnForceRefresh');
    if (btnForceRefresh) {
        btnForceRefresh.addEventListener('click', () => {
            if (confirm('Bạn có chắc muốn bỏ qua bộ nhớ đệm và gọi Google Search Grounding để tra cứu lại không?')) {
                handleAdvisorSubmit(true);
            }
        });
    }

    const btnSaveToGarden = document.getElementById('btnSaveToGarden');
    if (btnSaveToGarden) {
        btnSaveToGarden.addEventListener('click', handleSaveCurrentPlantToGarden);
    }
}

function escapeManualHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

function findManualPlantRecordForQuery(query) {
    const q = normalizePlantSearchText(query);
    if (!q) return { record: null, ambiguous: false };
    const records = getManualPlantRecords();
    const exact = records.filter(p =>
        normalizePlantSearchText(p.name) === q || normalizePlantSearchText(p.scientificName) === q
    );
    if (exact.length === 1) return { record: exact[0], ambiguous: false };
    if (exact.length > 1) return { record: null, ambiguous: true };
    const partial = records.filter(p => {
        const name = normalizePlantSearchText(p.name);
        const scientific = normalizePlantSearchText(p.scientificName);
        return (name && name.includes(q)) || (scientific && scientific.includes(q));
    });
    if (partial.length === 1) return { record: partial[0], ambiguous: false };
    return { record: null, ambiguous: partial.length > 1 };
}

function manualRecordToAdvisorReport(plant) {
    const rangeText = (range, unit) => range && Number.isFinite(Number(range.min)) && Number.isFinite(Number(range.max))
        ? `${range.min}–${range.max}${unit}` : 'Chưa nhập dữ liệu';
    const conditions = [
        { factor: '🌡️ Nhiệt độ', range: plant.temperature, unit: '°C', gauge: 'temp' },
        { factor: '💧 Độ ẩm đất', range: plant.soilMoisture, unit: '%', gauge: 'soilMoisture' },
        { factor: '☁️ Độ ẩm không khí', range: plant.airHumidity, unit: '%', gauge: 'airHumidity' }
    ].filter(item => item.range);
    const note = escapeManualHtml(plant.conditions || plant.notes || 'Đối chiếu theo khoảng tham chiếu do người dùng nhập.');
    const gauges = {
        temp: { current: rangeText(plant.temperature, '°C'), percent: null, note: 'Khoảng nhiệt độ do người dùng nhập; không phải số đo hiện tại.' },
        soilMoisture: { current: rangeText(plant.soilMoisture, '%'), percent: null, note: 'Khoảng độ ẩm đất do người dùng nhập; không phải số đo hiện tại.' },
        airHumidity: { current: rangeText(plant.airHumidity, '%'), percent: null, note: 'Khoảng độ ẩm không khí do người dùng nhập; không phải số đo hiện tại.' },
        light: { current: plant.light ? escapeManualHtml(plant.light) : 'Chưa nhập dữ liệu', percent: null, note: 'Nhu cầu ánh sáng do người dùng nhập.' }
    };
    return {
        plantName: plant.name,
        scientificName: escapeManualHtml(plant.scientificName || 'Chưa nhập'),
        family: 'Chưa có dữ liệu',
        season: plant.stage || 'Chưa nhập giai đoạn',
        avatar: '🌱',
        isLiveSearch: false,
        isManualLibraryRecord: true,
        notice: 'Đang sử dụng hồ sơ trong Thư viện Dữ liệu Cây Trồng của bạn. Không gọi API và không tự bổ sung số liệu còn thiếu.',
        conditions: conditions.map(item => ({
            factor: item.factor,
            safeRange: rangeText(item.range, item.unit),
            optimal: 'Khoảng tham chiếu đã nhập',
            note,
            citeId: ''
        })),
        gauges,
        wateringGuide: `<p>${plant.watering ? escapeManualHtml(plant.watering) : 'Chưa nhập hướng dẫn tưới nước.'}</p>`,
        stageCareGuide: `<p><strong>Giai đoạn:</strong> ${escapeManualHtml(plant.stage || 'Chưa nhập')}</p><p><strong>Đất/giá thể:</strong> ${escapeManualHtml(plant.soilType || 'Chưa nhập')}</p><p><strong>Điều kiện áp dụng:</strong> ${escapeManualHtml(plant.conditions || 'Chưa nhập')}</p><p><strong>Ghi chú:</strong> ${escapeManualHtml(plant.notes || 'Không có')}</p>`,
        ventilationGuide: `<p>${plant.ventilation ? escapeManualHtml(plant.ventilation) : 'Chưa nhập yêu cầu thông gió.'}</p><p><strong>Ánh sáng:</strong> ${plant.light ? escapeManualHtml(plant.light) : 'Chưa nhập'}</p>`,
        issues: [],
        verification: {
            verifiedFacts: `<p>Các thông số dưới đây được lấy trực tiếp từ hồ sơ do người dùng lưu trong thư viện.</p><p><strong>Nguồn do người dùng cung cấp:</strong> ${escapeManualHtml(plant.source || 'Chưa nhập')}</p>`,
            aiOpinions: '<p>Không sử dụng AI để tự suy diễn hoặc bổ sung thông số.</p>',
            divergence: '<p>GreenCare chỉ đối chiếu các giá trị đã nhập; độ tin cậy phụ thuộc vào nguồn và phương pháp đo của hồ sơ.</p>',
            sources: [],
            limitations: ['Dữ liệu do người dùng nhập; cần kiểm tra nguồn tài liệu và điều kiện áp dụng.', 'Khoảng tham chiếu không tự động được xem là ngưỡng cảnh báo hoặc ngưỡng tối ưu.', 'Chỉ các chỉ số có đủ cận dưới và cận trên mới được hiển thị để đối chiếu.']
        }
    };
}

async function handleAdvisorSubmit(forceRefresh = false) {
    const plantName = document.getElementById('plantNameInput').value.trim();
    const growthStage = document.getElementById('growthStageSelect').value;
    const env = document.getElementById('envSelect').value;
    const soil = document.getElementById('soilSelect').value;
    const region = document.getElementById('regionSelect').value;

    if (!plantName) {
        alert('Vui lòng nhập tên cây hoặc mô tả loại cây trồng!');
        document.getElementById('plantNameInput').focus();
        return;
    }

    // Ưu tiên hồ sơ do người dùng tự nhập: khớp tên thì dùng đúng dữ liệu đã lưu,
    // không gọi API và không rơi về benchmark của một loại cây khác.
    const manualMatch = findManualPlantRecordForQuery(plantName);
    if (manualMatch.record) {
        hideErrorBox(); hideLoadingBox();
        GreenCareState.lastQueryParams = { plantName, growthStage, env, soil, region };
        renderReport(manualRecordToAdvisorReport(manualMatch.record), false);
        showToast(`Đã tải đúng hồ sơ "${manualMatch.record.name}" từ thư viện cá nhân (offline).`, 'success');
        return;
    }
    if (manualMatch.ambiguous) {
        hideLoadingBox();
        showErrorBox(
            'Có nhiều hồ sơ cây trùng hoặc gần giống tên',
            'Hãy mở Thư viện Dữ liệu Cây Trồng, tìm tên cây và chọn đúng giai đoạn trong danh sách để đối chiếu. GreenCare không tự chọn ngẫu nhiên một hồ sơ.',
            [{ text: '🌱 Mở thư viện dữ liệu cây', action: () => switchTab('tab-plant-library') }]
        );
        return;
    }

    // Cache key
    const rawKey = `${plantName}_${growthStage}_${env}_${soil}_${region}`.toLowerCase();
    const cacheKey = rawKey.replace(/[^a-zA-Z0-9_]/g, '_');
    GreenCareState.lastQueryParams = { plantName, growthStage, env, soil, region };

    // 1. SMART CLIENT CACHE CHECK (0s latency, 0 network, 0 cost!)
    if (!forceRefresh) {
        const cachedItem = getFromLocalCache(cacheKey);
        if (cachedItem && cachedItem.data) {
            console.log(`[Client Cache HIT] Nạp từ LocalStorage cho "${plantName}"`);
            renderReport(cachedItem.data, true);
            showToast(`📦 Đã nạp từ bộ nhớ đệm (Tiết kiệm 1 lượt gọi AI & 0đ)!`, 'success');
            return;
        }
    }

    // Prepare UI state
    hideErrorBox();
    hideReportContainer();
    showLoadingBox();

    // Animate Stepper
    await animateStepperSteps();

    const payload = {
        plantName,
        growthStage,
        env,
        soil,
        region,
        forceRefresh
    };

    let reportData = null;
    let isFromCache = false;

    try {
        const response = await fetch('/api/advisor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const resData = await response.json();

        // 2. CHECK SPECIFIC ERROR CODES
        if (resData.code === 'DAILY_QUOTA_EXCEEDED') {
            // Reached daily limit in cost-saving mode
            hideLoadingBox();
            showErrorBox(
                'Đã Đạt Giới Hạn Tra Cứu Miễn Phí Hôm Nay',
                resData.message,
                [
                    { text: '📦 Xem các cây đã lưu trong bộ nhớ đệm', action: () => document.getElementById('cachedHistoryBar').scrollIntoView({ behavior: 'smooth' }) },
                    { text: '🥬 Mẫu Rau cải xanh', action: () => loadPresetAndRun('Rau cải xanh') },
                    { text: '🥗 Mẫu Rau xà lách', action: () => loadPresetAndRun('Rau xà lách') },
                    { text: '🍅 Mẫu Cà chua', action: () => loadPresetAndRun('Cà chua') }
                ]
            );
            return;
        }

        if (resData.code === 'GOOGLE_QUOTA_EXCEEDED') {
            // Google API 429 Quota Exceeded (Do NOT simulate or fake)
            hideLoadingBox();
            showErrorBox(
                'Hạn Mức Google Search Grounding Tạm Thời Đã Hết (HTTP 429)',
                resData.message,
                [
                    { text: '📦 Dùng kết quả đã lưu trong bộ nhớ đệm', action: () => document.getElementById('cachedHistoryBar').scrollIntoView({ behavior: 'smooth' }) },
                    { text: '🥬 Xem dữ liệu kiểm chứng Rau cải', action: () => loadPresetAndRun('Rau cải xanh') },
                    { text: '🥗 Xem dữ liệu kiểm chứng Xà lách', action: () => loadPresetAndRun('Rau xà lách') },
                    { text: '🍅 Xem dữ liệu kiểm chứng Cà chua', action: () => loadPresetAndRun('Cà chua') }
                ]
            );
            return;
        }

        if (resData.code === 'API_KEY_REQUIRED') {
            // Missing API Key in .env
            const matchedBenchmark = findBenchmarkForQuery(plantName);
            if (matchedBenchmark) {
                reportData = JSON.parse(JSON.stringify(matchedBenchmark));
                reportData.isLiveSearch = false;
                reportData.notice = 'Báo cáo được tổng hợp từ Cơ sở dữ liệu Kiểm chứng Khoa học (Học viện Nông nghiệp VN, FCRI, FAVRI). Khởi động start_server.bat và cấu hình GEMINI_API_KEY trong file .env để kích hoạt tra cứu thời gian thực.';
            } else {
                hideLoadingBox();
                showErrorBox(
                    'Chưa Cấu Hình API Key Trong File .env',
                    'Backend đang chạy nhưng biến GEMINI_API_KEY chưa được điền trong file greencare/.env. Vui lòng lấy key miễn phí tại Google AI Studio.',
                    [
                        { text: '⚙️ Xem hướng dẫn cấu hình .env', action: () => switchTab('tab-settings') },
                        { text: '🥬 Thử mẫu Rau cải', action: () => loadPresetAndRun('Rau cải xanh') },
                        { text: '🥗 Thử mẫu Xà lách', action: () => loadPresetAndRun('Rau xà lách') },
                        { text: '🍅 Thử mẫu Cà chua', action: () => loadPresetAndRun('Cà chua') }
                    ]
                );
                return;
            }
        } else if (response.ok && resData.success && resData.report) {
            reportData = resData.report;
            isFromCache = !!resData.cached;
            reportData.isLiveSearch = !isFromCache;
            reportData.groundingMetadata = resData.groundingMetadata || null;

            // Save to client cache as well
            putToLocalCache(cacheKey, reportData);

            // Update daily usage display
            checkBackendHealth();
        } else {
            throw new Error(resData.message || 'Lỗi không xác định khi gọi API');
        }

    } catch (netErr) {
        console.warn('Backend call failed, using verified scientific benchmark fallback:', netErr);
        const matchedBenchmark = findBenchmarkForQuery(plantName);
        if (matchedBenchmark) {
            reportData = JSON.parse(JSON.stringify(matchedBenchmark));
            reportData.isLiveSearch = false;
            reportData.notice = 'Báo cáo từ Cơ sở dữ liệu Kiểm chứng Khoa học Nông nghiệp Việt Nam.';
        } else {
            hideLoadingBox();
            showErrorBox(
                'Không Thể Kết Nối Máy Chủ AI',
                'Không thể kết nối đến máy chủ Backend tại http://localhost:3000. Hãy nhấp đúp tệp start_server.bat để khởi động.',
                [
                    { text: '🥬 Xem mẫu Rau cải', action: () => loadPresetAndRun('Rau cải xanh') },
                    { text: '🥗 Xem mẫu Xà lách', action: () => loadPresetAndRun('Rau xà lách') },
                    { text: '🍅 Xem mẫu Cà chua', action: () => loadPresetAndRun('Cà chua') }
                ]
            );
            return;
        }
    }

    hideLoadingBox();
    renderReport(reportData, isFromCache);
}

function findBenchmarkForQuery(query) {
    const q = String(query || '').toLocaleLowerCase('vi').normalize('NFC');
    if (q.includes('cải') || q.includes('cai') || q.includes('mustard') || q.includes('brassica')) return SCIENTIFIC_BENCHMARKS['rau cải'];
    if (q.includes('xà lách') || q.includes('xa lach') || q.includes('lettuce') || q.includes('salad')) return SCIENTIFIC_BENCHMARKS['rau xà lách'];
    if (q.includes('cà chua') || q.includes('ca chua') || q.includes('tomato') || q.includes('lycopersicum')) return SCIENTIFIC_BENCHMARKS['cà chua'];
    // Cây chưa có dữ liệu phải được báo thiếu dữ liệu, không gán nhầm thành rau cải.
    return null;
}

function loadPresetAndRun(presetName) {
    const btn = Array.from(document.querySelectorAll('.preset-btn')).find(b => b.getAttribute('data-plant').toLowerCase().includes(presetName.toLowerCase()));
    if (btn) {
        btn.click();
        handleAdvisorSubmit(false);
    }
}

// Stepper animation
async function animateStepperSteps() {
    const stepNodes = [
        document.getElementById('stepNode1'),
        document.getElementById('stepNode2'),
        document.getElementById('stepNode3'),
        document.getElementById('stepNode4')
    ];
    const stepLines = [
        document.getElementById('stepLine1'),
        document.getElementById('stepLine2'),
        document.getElementById('stepLine3')
    ];
    const stepTitle = document.getElementById('loadingStepTitle');
    const stepDesc = document.getElementById('loadingStepDesc');

    stepNodes.forEach((n, idx) => {
        if (n) n.className = idx === 0 ? 'step-node active' : 'step-node';
    });
    stepLines.forEach(l => { if (l) l.className = 'step-line'; });

    if (stepTitle) stepTitle.textContent = 'Đang kích hoạt Google Search Grounding...';
    if (stepDesc) stepDesc.textContent = 'Gửi truy vấn tìm kiếm dữ liệu sinh thái và khí hậu thực tế.';
    await delay(350);

    if (stepNodes[0]) stepNodes[0].className = 'step-node done';
    if (stepLines[0]) stepLines[0].className = 'step-line done';
    if (stepNodes[1]) stepNodes[1].className = 'step-node active';
    if (stepTitle) stepTitle.textContent = 'Đang quét tài liệu từ các Viện & Trường ĐH Nông nghiệp...';
    if (stepDesc) stepDesc.textContent = 'Ưu tiên nguồn: Học viện Nông nghiệp VN, Viện KHKT Nông nghiệp, Cục Trồng trọt.';
    await delay(350);

    if (stepNodes[1]) stepNodes[1].className = 'step-node done';
    if (stepLines[1]) stepLines[1].className = 'step-line done';
    if (stepNodes[2]) stepNodes[2].className = 'step-node active';
    if (stepTitle) stepTitle.textContent = 'Đang đối chiếu số liệu nhiệt độ, độ ẩm & ánh sáng...';
    if (stepDesc) stepDesc.textContent = 'So sánh độ lệch giữa các nghiên cứu theo điều kiện môi trường bạn đã chọn.';
    await delay(350);

    if (stepNodes[2]) stepNodes[2].className = 'step-node done';
    if (stepLines[2]) stepLines[2].className = 'step-line done';
    if (stepNodes[3]) stepNodes[3].className = 'step-node active';
    if (stepTitle) stepTitle.textContent = 'Hoàn tất kiểm chứng – Đang xuất báo cáo đề xuất...';
    if (stepDesc) stepDesc.textContent = 'Tạo biểu đồ dải thông số và danh mục trích dẫn nguồn có thể kiểm tra.';
    await delay(250);
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ==========================================================================
// REPORT RENDERING
// ==========================================================================
function renderReport(data, isCached = false) {
    GreenCareState.currentReport = data;

    const reportContainer = document.getElementById('advisorReportContainer');
    if (!reportContainer) return;

    // 1. Plant Identity & Avatar
    document.getElementById('reportPlantAvatar').textContent = data.avatar || '🌱';
    document.getElementById('reportPlantName').textContent = data.plantName || 'Cây Trồng Được Tư Vấn';
    const thirdMetaLabel = data.isManualLibraryRecord ? 'Giai đoạn' : 'Thời vụ';
    document.getElementById('reportPlantMeta').innerHTML = `
        <span><strong>Khoa học:</strong> <i>${data.scientificName || 'N/A'}</i></span> •
        <span><strong>Họ:</strong> ${data.family || 'Thực vật'}</span> •
        <span><strong>${thirdMetaLabel}:</strong> ${data.season || 'Chưa có dữ liệu'}</span>
    `;

    // Badges & Cache Status
    const verifiedBadge = document.getElementById('reportVerifiedBadge');
    const cacheBadge = document.getElementById('reportCacheBadge');
    const btnForceRefresh = document.getElementById('btnForceRefresh');

    if (verifiedBadge) {
        if (data.isManualLibraryRecord) {
            verifiedBadge.innerHTML = '<span class="tag-icon">📚</span> Thư viện dữ liệu do người dùng nhập (Offline)';
        } else if (data.isLiveSearch) {
            verifiedBadge.innerHTML = '<span class="tag-icon">🌐</span> Google Search Grounding (Live Verified)';
        } else {
            verifiedBadge.innerHTML = '<span class="tag-icon">🛡️</span> Dữ liệu tham khảo tích hợp (cần đối chiếu nguồn)';
        }
    }

    if (cacheBadge) {
        cacheBadge.style.display = isCached ? 'inline-flex' : 'none';
    }

    if (btnForceRefresh) {
        btnForceRefresh.style.display = isCached ? 'inline-flex' : 'none';
    }

    // 2. Conditions Table
    const tableBody = document.getElementById('conditionsTableBody');
    tableBody.innerHTML = '';
    if (data.conditions && data.conditions.length > 0) {
        data.conditions.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${item.factor}</strong></td>
                <td>${item.safeRange}</td>
                <td><span class="table-optimal">${item.optimal}</span></td>
                <td>${item.note}</td>
                <td>${item.citeId ? `<a href="#source-${item.citeId}" class="cite-pill" title="Xem nguồn trích dẫn [${item.citeId}]">[${item.citeId}]</a>` : '—'}</td>
            `;
            tableBody.appendChild(tr);
        });
    }

    // 3. Visual Range Gauges
    if (data.gauges) {
        if (data.gauges.temp) {
            document.getElementById('gaugeTempVal').textContent = data.gauges.temp.current;
            const needle = document.getElementById('tempNeedle');
            if (needle) { if (Number.isFinite(data.gauges.temp.percent)) { needle.style.left = `${data.gauges.temp.percent}%`; needle.style.visibility = 'visible'; } else needle.style.visibility = 'hidden'; }
        }
        if (data.gauges.soilMoisture) {
            document.getElementById('gaugeSoilMoistureVal').textContent = data.gauges.soilMoisture.current;
            const needle = document.getElementById('soilNeedle');
            if (needle) { if (Number.isFinite(data.gauges.soilMoisture.percent)) { needle.style.left = `${data.gauges.soilMoisture.percent}%`; needle.style.visibility = 'visible'; } else needle.style.visibility = 'hidden'; }
        }
        if (data.gauges.airHumidity) {
            document.getElementById('gaugeAirHumidityVal').textContent = data.gauges.airHumidity.current;
            const needle = document.getElementById('airNeedle');
            if (needle) { if (Number.isFinite(data.gauges.airHumidity.percent)) { needle.style.left = `${data.gauges.airHumidity.percent}%`; needle.style.visibility = 'visible'; } else needle.style.visibility = 'hidden'; }
        }
        if (data.gauges.light) {
            document.getElementById('gaugeLightVal').textContent = data.gauges.light.current;
            const needle = document.getElementById('lightNeedle');
            if (needle) { if (Number.isFinite(data.gauges.light.percent)) { needle.style.left = `${data.gauges.light.percent}%`; needle.style.visibility = 'visible'; } else needle.style.visibility = 'hidden'; }
        }
    }

    // 4. Detailed Guidance
    document.getElementById('reportWateringGuide').innerHTML = data.wateringGuide || '<p>Tưới nước đều đặn khi mặt đất se khô.</p>';
    document.getElementById('reportStageCareGuide').innerHTML = data.stageCareGuide || '<p>Chăm sóc theo nhu cầu sinh trưởng.</p>';
    document.getElementById('reportVentilationGuide').innerHTML = data.ventilationGuide || '<p>Giữ thông thoáng tốt.</p>';

    // 5. Environmental Issues & Risks
    const issuesContainer = document.getElementById('reportIssuesList');
    issuesContainer.innerHTML = '';
    if (data.issues && data.issues.length > 0) {
        data.issues.forEach(iss => {
            const card = document.createElement('div');
            card.className = 'issue-card';
            card.innerHTML = `
                <h4>⚠️ ${iss.name}</h4>
                <p>${iss.desc}</p>
                <div class="issue-solution"><strong>🛡️ Biện pháp xử lý:</strong> ${iss.solution}</div>
            `;
            issuesContainer.appendChild(card);
        });
    }

    // 6. Section 3: Verification & Grounding Evidence
    if (data.verification) {
        document.getElementById('reportVerifiedFacts').innerHTML = data.verification.verifiedFacts || '<p>Chưa có dữ liệu xác nhận.</p>';
        document.getElementById('reportAiOpinions').innerHTML = data.verification.aiOpinions || '<p>Khuyến nghị dựa trên tổng hợp môi trường trồng.</p>';
        document.getElementById('reportDivergenceContent').innerHTML = data.verification.divergence || '<p>Các nguồn thống nhất cao về chỉ số kỹ thuật.</p>';

        const scoreBadge = document.getElementById('reportReliabilityBadge');
        if (scoreBadge) {
            if (data.verification.score) {
                scoreBadge.style.display = 'inline-flex';
                scoreBadge.innerHTML = `<span class="score-icon">★</span> <span class="score-text">Độ tin cậy: ${data.verification.score}</span>`;
            } else {
                scoreBadge.textContent = '';
                scoreBadge.style.display = 'none';
            }
        }

        const sourcesTableBody = document.getElementById('reportSourcesTableBody');
        sourcesTableBody.innerHTML = '';
        if (data.verification.sources && data.verification.sources.length > 0) {
            data.verification.sources.forEach(s => {
                const tr = document.createElement('tr');
                tr.id = `source-${s.id}`;
                tr.innerHTML = `
                    <td><span class="cite-pill">[${s.id}]</span></td>
                    <td><strong>${s.title}</strong></td>
                    <td>${s.org}</td>
                    <td>
                        <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="source-link" title="Mở tài liệu kiểm chứng">
                            ${s.url} <span>↗</span>
                        </a>
                    </td>
                    <td>${s.date || 'Gần nhất'}</td>
                `;
                sourcesTableBody.appendChild(tr);
            });
        }

        const limList = document.getElementById('reportLimitationsList');
        limList.innerHTML = '';
        if (data.verification.limitations && data.verification.limitations.length > 0) {
            data.verification.limitations.forEach(lim => {
                const li = document.createElement('li');
                li.textContent = lim;
                limList.appendChild(li);
            });
        }
    }

    reportContainer.style.display = 'block';
    reportContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });

    showToast(`Báo cáo cho "${data.plantName}" đã hiển thị thành công!`, 'success');
}

// Action: Save Current Plant to My Garden
function handleSaveCurrentPlantToGarden() {
    if (!GreenCareState.currentReport) return;

    const report = GreenCareState.currentReport;
    const newId = `plant-${Date.now()}`;
    const newPlant = {
        id: newId,
        name: report.plantName,
        scientificName: report.scientificName,
        stage: 'Được tư vấn bởi AI Plant Advisor',
        location: document.getElementById('envSelect').options[document.getElementById('envSelect').selectedIndex].text,
        soil: document.getElementById('soilSelect').options[document.getElementById('soilSelect').selectedIndex].text,
        tempRange: report.gauges?.temp?.current || '20°C - 25°C',
        moisture: report.gauges?.soilMoisture?.current || '70%',
        waterSchedule: 'Theo khuyến nghị AI',
        lastWatered: 'Chưa tưới (Mới thêm)',
        status: 'Cần tưới nước',
        icon: report.avatar || '🌱'
    };

    GreenCareState.myGarden.unshift(newPlant);
    savePersistentGreenCareData();
    initGardenView();
    updateGardenBadge();

    GreenCareState.careSchedule.morning.push({
        id: `task-${Date.now()}`,
        title: `Tưới nước cho ${newPlant.name}`,
        desc: `Theo khuyến nghị: ${newPlant.waterSchedule}`,
        plant: newPlant.name,
        completed: false
    });
    savePersistentGreenCareData();
    initScheduleView();

    showToast(`Đã thêm "${newPlant.name}" vào Vườn Của Tôi và cập nhật Lịch Tưới!`, 'success');
    switchTab('tab-garden');
}

// ==========================================================================
// MY GARDEN CONTROLLER (100% Hoạt động độc lập, không phụ thuộc AI)
// ==========================================================================
function initGardenView() {
    const gardenGrid = document.getElementById('gardenGrid');
    if (!gardenGrid) return;

    gardenGrid.innerHTML = '';
    GreenCareState.myGarden.forEach(plant => {
        const card = document.createElement('div');
        card.className = 'plant-card';
        card.innerHTML = `
            <div class="plant-card-top">
                <div class="card-plant-icon">${escapeHTML(plant.icon)}</div>
                <div class="card-plant-info">
                    <h3>${escapeHTML(plant.name)}</h3>
                    <div class="card-plant-sub"><i>${escapeHTML(plant.scientificName)}</i></div>
                    <span class="card-plant-stage">${escapeHTML(plant.stage)}</span>
                </div>
            </div>
            <div class="plant-card-body">
                <div class="param-mini-row">
                    <span>📍 Vị trí:</span>
                    <strong>${escapeHTML(plant.location)}</strong>
                </div>
                <div class="param-mini-row">
                    <span>🌱 Loại đất:</span>
                    <strong>${escapeHTML(plant.soil)}</strong>
                </div>
                <div class="param-mini-row">
                    <span>🌡️ Nhiệt độ:</span>
                    <strong>${escapeHTML(plant.tempRange)}</strong>
                </div>
                <div class="param-mini-row">
                    <span>💧 Độ ẩm đất:</span>
                    <strong>${escapeHTML(plant.moisture)}</strong>
                </div>
                <div class="param-mini-row">
                    <span>🕒 Lần tưới cuối:</span>
                    <strong>${escapeHTML(plant.lastWatered)}</strong>
                </div>
            </div>
            <div class="plant-card-actions">
                <button class="btn btn-sm btn-primary flex-1" onclick="waterPlant('${plant.id}')">
                    <span>💧 Đã Tưới Nước</span>
                </button>
                <button class="btn btn-sm btn-secondary" onclick="viewPlantAdvisor('${escapeHTML(plant.name)}')" title="Tra cứu lại điều kiện với AI">
                    <span>🌿 Tư Vấn AI</span>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteGardenPlant('${plant.id}')" title="Xóa cây khỏi vườn riêng của máy này">🗑️ Xóa</button>
            </div>
        `;
        gardenGrid.appendChild(card);
    });

    const totalEl = document.getElementById('statTotalPlants');
    if (totalEl) totalEl.textContent = GreenCareState.myGarden.length;

    const needWaterEl = document.getElementById('statNeedWater');
    if (needWaterEl) {
        const count = GreenCareState.myGarden.filter(p => p.status === 'Cần tưới nước').length;
        needWaterEl.textContent = count;
    }

    updateGardenBadge();
    initModalHandlers();
}

function updateGardenBadge() {
    const badge = document.getElementById('gardenCountBadge');
    if (badge) badge.textContent = GreenCareState.myGarden.length;
}

window.deleteGardenPlant = function(plantId) {
    const plant = GreenCareState.myGarden.find(p => p.id === plantId);
    if (!plant || !confirm(`Xóa cây "${plant.name}" khỏi vườn trên thiết bị này? Thư viện cây dùng chung không bị ảnh hưởng.`)) return;
    GreenCareState.myGarden = GreenCareState.myGarden.filter(p => p.id !== plantId);
    GreenCareState.careSchedule.morning = GreenCareState.careSchedule.morning.filter(t => t.plant !== plant.name);
    GreenCareState.careSchedule.afternoon = GreenCareState.careSchedule.afternoon.filter(t => t.plant !== plant.name);
    savePersistentGreenCareData(); initGardenView(); initScheduleView();
    showToast(`Đã xóa "${plant.name}" khỏi vườn riêng.`, 'success');
};

window.waterPlant = function(plantId) {
    const plant = GreenCareState.myGarden.find(p => p.id === plantId);
    if (plant) {
        const now = new Date();
        const timeStr = `Hôm nay, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        plant.lastWatered = timeStr;
        plant.status = 'Khỏe mạnh';
        savePersistentGreenCareData();
        initGardenView();
        showToast(`Đã ghi nhận tưới nước cho ${plant.name} lúc ${timeStr}!`, 'success');
    }
};

window.viewPlantAdvisor = function(plantName) {
    document.getElementById('plantNameInput').value = plantName;
    switchTab('tab-advisor');
    handleAdvisorSubmit(false);
};

function initModalHandlers() {
    const modal = document.getElementById('addPlantModal');
    const btnOpen = document.getElementById('btnOpenAddPlantModal');
    const btnClose = document.getElementById('btnCloseModal');
    const btnCancel = document.getElementById('btnCancelModal');
    const form = document.getElementById('addPlantForm');

    if (btnOpen && modal) {
        btnOpen.addEventListener('click', () => { modal.style.display = 'flex'; });
    }
    const closeModal = () => { if (modal) modal.style.display = 'none'; };
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('modalPlantName').value.trim();
            const location = document.getElementById('modalPlantLocation').value;
            const watering = document.getElementById('modalPlantWatering').value;

            if (name) {
                GreenCareState.myGarden.unshift({
                    id: `plant-${Date.now()}`,
                    name,
                    scientificName: 'Thực vật vườn nhà',
                    stage: 'Đang theo dõi',
                    location,
                    soil: 'Đất vườn thông thường',
                    tempRange: '20°C - 28°C',
                    moisture: '65% - 75%',
                    waterSchedule: watering,
                    lastWatered: 'Vừa thêm vào vườn',
                    status: 'Khỏe mạnh',
                    icon: '🌱'
                });
                savePersistentGreenCareData();
                initGardenView();
                closeModal();
                form.reset();
                showToast(`Đã thêm cây "${name}" vào vườn!`, 'success');
            }
        });
    }
}

// ==========================================================================
// CARE SCHEDULE CONTROLLER (100% Hoạt động độc lập, không phụ thuộc AI)
// ==========================================================================
function initScheduleView() {
    const morningList = document.getElementById('morningTasksList');
    const afternoonList = document.getElementById('afternoonTasksList');
    if (!morningList || !afternoonList) return;

    morningList.innerHTML = '';
    GreenCareState.careSchedule.morning.forEach(task => {
        morningList.appendChild(createTaskCard(task, 'morning'));
    });

    afternoonList.innerHTML = '';
    GreenCareState.careSchedule.afternoon.forEach(task => {
        afternoonList.appendChild(createTaskCard(task, 'afternoon'));
    });

    const dateBadge = document.getElementById('todayDateBadge');
    if (dateBadge) {
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateBadge.textContent = today.toLocaleDateString('vi-VN', options);
    }
}

function createTaskCard(task, period) {
    const div = document.createElement('div');
    div.className = `task-card ${task.completed ? 'completed' : ''}`;
    div.innerHTML = `
        <div class="task-left">
            <span class="task-icon">${task.completed ? '✅' : '💧'}</span>
            <div>
                <div class="task-title">${escapeHTML(task.title)}</div>
                <div class="task-desc">${escapeHTML(task.desc)} • <i>${escapeHTML(task.plant)}</i></div>
            </div>
        </div>
        <button class="btn btn-sm ${task.completed ? 'btn-secondary' : 'btn-outline-green'}" onclick="toggleTask('${task.id}', '${period}')">
            ${task.completed ? 'Đã Xong' : 'Hoàn Thành'}
        </button>
    `;
    return div;
}

window.toggleTask = function(taskId, period) {
    const list = GreenCareState.careSchedule[period];
    if (list) {
        const task = list.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            savePersistentGreenCareData();
            initScheduleView();
            showToast(task.completed ? `Đã hoàn thành: ${task.title}!` : `Đã mở lại nhiệm vụ`, 'success');
        }
    }
};

// ==========================================================================
// HANDBOOK CONTROLLER (100% Hoạt động độc lập, không phụ thuộc AI)
// ==========================================================================
async function initHandbookView() {
    const grid = document.getElementById('handbookGrid');
    const searchInput = document.getElementById('handbookSearch');
    const form = document.getElementById('sharedDiseaseForm');
    if (!grid) return;

    async function saveSharedDiseases() {
        const response = await fetch('/api/shared/disease-library', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records: GreenCareState.customHandbook }) });
        if (!response.ok) throw new Error('Không thể lưu thư viện bệnh chung lên máy chủ.');
    }
    const render = () => {
        const query = normalizePlantSearchText(searchInput?.value || '');
        const all = [...GreenCareState.handbook, ...GreenCareState.customHandbook];
        const items = all.filter(h => [h.title,h.target,h.symptoms,h.remedy].some(v => normalizePlantSearchText(v).includes(query)));
        grid.replaceChildren();
        items.forEach(hb => {
            const card = document.createElement('article'); card.className = 'handbook-card';
            const header = document.createElement('div'); header.className = 'hb-header';
            const icon = document.createElement('span'); icon.className = 'hb-icon'; icon.textContent = hb.icon || '🦠';
            const heading = document.createElement('div');
            const title = document.createElement('h3'); title.textContent = hb.title;
            const target = document.createElement('small'); target.style.color = '#64748b'; target.textContent = `Đối tượng: ${hb.target}`;
            heading.append(title,target); header.append(icon,heading); card.append(header);
            const symptoms = document.createElement('div'); symptoms.className = 'hb-symptoms'; symptoms.textContent = `Triệu chứng: ${hb.symptoms}`;
            const remedy = document.createElement('div'); remedy.className = 'hb-remedy'; remedy.textContent = `🌿 Biện pháp: ${hb.remedy}`; card.append(symptoms,remedy);
            if (hb.sharedCustom) {
                const del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn-outline-danger btn-sm'; del.textContent = 'Xóa bệnh này khỏi thư viện chung';
                del.addEventListener('click', async () => {
                    if (!confirm(`Xóa bệnh "${hb.title}" khỏi thư viện dùng chung cho tất cả máy?`)) return;
                    GreenCareState.customHandbook = GreenCareState.customHandbook.filter(x => x.id !== hb.id);
                    try { await saveSharedDiseases(); render(); showToast('Đã xóa bệnh khỏi thư viện chung.', 'success'); }
                    catch (e) { showToast(e.message, 'error'); }
                }); card.append(del);
            }
            grid.append(card);
        });
        if (!items.length) { const empty = document.createElement('p'); empty.className = 'manual-empty'; empty.textContent = 'Không tìm thấy bệnh phù hợp.'; grid.append(empty); }
    };
    try {
        const response = await fetch('/api/shared/disease-library');
        if (!response.ok) throw new Error('Không tải được thư viện bệnh chung.');
        const data = await response.json();
        GreenCareState.customHandbook = (Array.isArray(data.records) ? data.records : []).map(d => ({...d, sharedCustom: true}));
    } catch (error) { console.warn(error); showToast('Chưa tải được bệnh mới từ máy chủ.', 'warning'); }
    render();
    if (searchInput) searchInput.addEventListener('input', render);
    if (form) form.addEventListener('submit', async event => {
        event.preventDefault();
        const val = id => document.getElementById(id).value.trim();
        const title = val('newDiseaseTitle'), target = val('newDiseaseTarget'), symptoms = val('newDiseaseSymptoms'), remedy = val('newDiseaseRemedy');
        if (!title || !target || !symptoms || !remedy) { showToast('Vui lòng nhập đầy đủ thông tin bệnh.', 'warning'); return; }
        const record = { id: `disease-${Date.now()}-${Math.random().toString(16).slice(2,8)}`, title, icon: val('newDiseaseIcon') || '🦠', target, symptoms, remedy, sharedCustom: true, createdAt: new Date().toISOString() };
        GreenCareState.customHandbook.push(record);
        try { await saveSharedDiseases(); form.reset(); render(); showToast('Đã thêm bệnh vào thư viện chung. Các máy khác sẽ thấy khi tải lại trang.', 'success'); }
        catch (error) { GreenCareState.customHandbook.pop(); showToast(error.message, 'error'); }
    });
}

// ==========================================================================
// UTILITIES: TOASTS, LOADERS & ERRORS
// ==========================================================================
function showLoadingBox() {
    const el = document.getElementById('advisorLoadingBox');
    if (el) el.style.display = 'block';
}

function hideLoadingBox() {
    const el = document.getElementById('advisorLoadingBox');
    if (el) el.style.display = 'none';
}

function hideReportContainer() {
    const el = document.getElementById('advisorReportContainer');
    if (el) el.style.display = 'none';
}

function showErrorBox(title, message, actions = []) {
    const el = document.getElementById('advisorErrorBox');
    if (!el) return;

    document.getElementById('errorTitle').textContent = title;
    document.getElementById('errorMessage').textContent = message;

    const actionContainer = document.getElementById('errorActions');
    actionContainer.innerHTML = '';
    actions.forEach(a => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-sm btn-outline-secondary';
        btn.textContent = a.text;
        btn.addEventListener('click', a.action);
        actionContainer.appendChild(btn);
    });

    el.style.display = 'flex';
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hideErrorBox() {
    const el = document.getElementById('advisorErrorBox');
    if (el) el.style.display = 'none';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : 'ℹ️'}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}
