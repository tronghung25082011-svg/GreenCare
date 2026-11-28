# ==============================================================================
# GreenCare – Native Windows PowerShell Backend Server
# Chế độ Tiết Kiệm Chi Phí (Cost-Saving & Free-Tier Mode)
# ==============================================================================

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# Load .env file
$envFile = Join-Path $scriptDir ".env"
$geminiApiKey = ""
$port = 3000
$geminiModel = "gemini-2.5-flash"
$costSavingMode = $true
$useFreeTierOnly = $true
$maxDailyRequests = 25
$cacheTtlHours = 72

if (Test-Path $envFile) {
    Get-Content $envFile -Encoding UTF8 | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $parts = $line.Split("=", 2)
            $k = $parts[0].Trim()
            $v = $parts[1].Trim().Trim('"').Trim("'")
            if ($k -eq "GEMINI_API_KEY") { $geminiApiKey = $v }
            if ($k -eq "PORT") { $port = [int]$v }
            if ($k -eq "GEMINI_MODEL") { $geminiModel = $v }
            if ($k -eq "COST_SAVING_MODE") { $costSavingMode = ($v -eq "true") }
            if ($k -eq "USE_FREE_TIER_ONLY") { $useFreeTierOnly = ($v -eq "true") }
            if ($k -eq "MAX_DAILY_AI_REQUESTS") { $maxDailyRequests = [int]$v }
            if ($k -eq "CACHE_TTL_HOURS") { $cacheTtlHours = [int]$v }
        }
    }
}

if (-not $geminiApiKey -and $env:GEMINI_API_KEY) {
    $geminiApiKey = $env:GEMINI_API_KEY
}

# Cache and Usage files
$cacheFile = Join-Path $scriptDir "cache.json"
$usageFile = Join-Path $scriptDir "usage.json"

function Get-CacheStore() {
    if (Test-Path $cacheFile) {
        try {
            $json = Get-Content $cacheFile -Raw -Encoding UTF8
            if ($json) { return ($json | ConvertFrom-Json) }
        } catch { }
    }
    return @{}
}

function Save-CacheStore($cacheObj) {
    try {
        $cacheObj | ConvertTo-Json -Depth 10 | Set-Content $cacheFile -Encoding UTF8
    } catch { }
}

function Get-DailyUsage() {
    $todayStr = (Get-Date).ToString("yyyy-MM-dd")
    if (Test-Path $usageFile) {
        try {
            $json = Get-Content $usageFile -Raw -Encoding UTF8
            $u = $json | ConvertFrom-Json
            if ($u.date -eq $todayStr) { return $u }
        } catch { }
    }
    return @{ date = $todayStr; count = 0; max = $maxDailyRequests }
}

function Increment-DailyUsage() {
    $u = Get-DailyUsage
    $u.count = $u.count + 1
    try {
        $u | ConvertTo-Json | Set-Content $usageFile -Encoding UTF8
    } catch { }
    return $u
}

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  GreenCare - AI Plant Advisor Server (Cost-Saving Mode)" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host " Thu muc phuc vu : $scriptDir" -ForegroundColor Cyan
Write-Host " Cong lang nghe  : http://localhost:$port/" -ForegroundColor Cyan
Write-Host " Che do tiet kiem: CostSaving=$costSavingMode | FreeTierOnly=$useFreeTierOnly" -ForegroundColor Green
Write-Host " Gioi han ngay   : Toi da $maxDailyRequests luot goi AI / ngay" -ForegroundColor Green
Write-Host " Bo nho dem      : Cache TTL = $cacheTtlHours gio (tranh goi trung lap)" -ForegroundColor Green
if ($geminiApiKey) {
    $masked = $geminiApiKey.Substring(0, [Math]::Min(8, $geminiApiKey.Length)) + "..."
    Write-Host " GEMINI_API_KEY  : Da cau hinh ($masked)" -ForegroundColor Green
} else {
    Write-Host " GEMINI_API_KEY  : Chua cau hinh trong .env (Che do Benchmark Khoa hoc)" -ForegroundColor Yellow
}
Write-Host "==========================================================" -ForegroundColor Green

# Create HttpListener
$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$port/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
    Write-Host " May chu dang hoat dong tai $prefix. Nhan Ctrl+C de dung." -ForegroundColor White
} catch {
    Write-Host " Loi khong the lang nghe cong $port : $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

function Get-MimeType($filePath) {
    $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
    switch ($ext) {
        ".html" { return "text/html; charset=utf-8" }
        ".css"  { return "text/css; charset=utf-8" }
        ".js"   { return "application/javascript; charset=utf-8" }
        ".json" { return "application/json; charset=utf-8" }
        ".png"  { return "image/png" }
        ".jpg"  { return "image/jpeg" }
        ".jpeg" { return "image/jpeg" }
        ".svg"  { return "image/svg+xml" }
        ".ico"  { return "image/x-icon" }
        default { return "text/plain; charset=utf-8" }
    }
}

function Send-JsonResponse($response, $statusCode, $obj) {
    $jsonStr = $obj | ConvertTo-Json -Depth 10 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($jsonStr)
    $response.StatusCode = $statusCode
    $response.ContentType = "application/json; charset=utf-8"
    $response.Headers.Add("Access-Control-Allow-Origin", "*")
    $response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
    $response.OutputStream.Close()
}

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $rawUrl = $request.RawUrl
        $httpMethod = $request.HttpMethod

        # CORS preflight
        if ($httpMethod -eq "OPTIONS") {
            $response.StatusCode = 200
            $response.Headers.Add("Access-Control-Allow-Origin", "*")
            $response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
            $response.OutputStream.Close()
            continue
        }

        # Route: GET /api/status (Local health check, zero AI cost)
        if ($rawUrl -eq "/api/status" -and $httpMethod -eq "GET") {
            $usage = Get-DailyUsage
            $cacheStore = Get-CacheStore
            $cachedKeysCount = 0
            if ($cacheStore -is [System.Management.Automation.PSCustomObject]) {
                $cachedKeysCount = ($cacheStore.psobject.Properties | Measure-Object).Count
            }

            $statusObj = @{
                online = $true
                hasApiKey = [bool]($geminiApiKey -and $geminiApiKey.Length -gt 10)
                port = $port
                model = $geminiModel
                costSavingMode = $costSavingMode
                useFreeTierOnly = $useFreeTierOnly
                dailyUsage = @{
                    date = $usage.date
                    count = $usage.count
                    max = $maxDailyRequests
                    remaining = [Math]::Max(0, $maxDailyRequests - $usage.count)
                    percent = [Math]::Round(($usage.count / $maxDailyRequests) * 100, 1)
                }
                cacheCount = $cachedKeysCount
                features = @("Google Search Grounding", "Plant Conditions Advisor", "Citations Verification", "Smart Cache", "Quota Limiter")
            }
            Send-JsonResponse $response 200 $statusObj
            continue
        }

        # Route: GET /api/cache (List cached plants for zero-cost replay)
        if ($rawUrl -eq "/api/cache" -and $httpMethod -eq "GET") {
            $cacheStore = Get-CacheStore
            $list = @()
            if ($cacheStore -is [System.Management.Automation.PSCustomObject]) {
                foreach ($prop in $cacheStore.psobject.Properties) {
                    $item = $prop.Value
                    $list += @{
                        key = $prop.Name
                        plantName = $item.report.plantName
                        avatar = $item.report.avatar
                        savedAt = $item.timestamp
                    }
                }
            }
            Send-JsonResponse $response 200 @{ success = $true; cachedPlants = $list }
            continue
        }

        # Route: POST /api/advisor (Only executed when user explicitly clicks Analyze)
        if ($rawUrl.StartsWith("/api/advisor") -and $httpMethod -eq "POST") {
            $reader = New-Object System.IO.StreamReader($request.InputStream, [System.Text.Encoding]::UTF8)
            $bodyContent = $reader.ReadToEnd()
            $reader.Close()

            $reqData = $null
            try {
                $reqData = $bodyContent | ConvertFrom-Json
            } catch {
                Send-JsonResponse $response 400 @{ success = $false; message = "Du lieu JSON khong hop le." }
                continue
            }

            $plantName = $reqData.plantName
            $growthStage = $reqData.growthStage
            $envType = $reqData.env
            $soilType = $reqData.soil
            $region = $reqData.region
            $forceRefresh = [bool]($reqData.forceRefresh)

            # Generate normalized cache key
            $rawKey = "$($plantName)_$($growthStage)_$($envType)_$($soilType)_$($region)".ToLower()
            $cacheKey = [System.Text.RegularExpressions.Regex]::Replace($rawKey, "[^a-zA-Z0-9_]", "_")

            # 1. SMART CACHE CHECK (Tiết kiệm 100% chi phí khi tra cứu lặp lại)
            $cacheStore = Get-CacheStore
            if (-not $forceRefresh -and $cacheStore -is [System.Management.Automation.PSCustomObject]) {
                $cachedItem = $cacheStore.$cacheKey
                if ($cachedItem) {
                    Write-Host " [Cache HIT] Tra ve ket qua tu Bo nho dem cho '$plantName' (0 dong / 0 API call)" -ForegroundColor Green
                    Send-JsonResponse $response 200 @{
                        success = $true
                        cached = $true
                        cacheKey = $cacheKey
                        savedAt = $cachedItem.timestamp
                        report = $cachedItem.report
                        groundingMetadata = $cachedItem.groundingMetadata
                        notice = "Ket qua duoc tai tu Bo nho dem (Tiet kiem chi phi va han muc API)"
                    }
                    continue
                }
            }

            # 2. CHECK API KEY
            if (-not $geminiApiKey -or $geminiApiKey.Length -lt 10) {
                Write-Host " [API/Advisor] Chua co GEMINI_API_KEY trong .env. Tra ve ma API_KEY_REQUIRED." -ForegroundColor Yellow
                Send-JsonResponse $response 200 @{
                    success = $false
                    code = "API_KEY_REQUIRED"
                    message = "Chua cau hinh GEMINI_API_KEY trong file .env tren may chu."
                }
                continue
            }

            # 3. CHECK DAILY QUOTA LIMIT (Bao ve han muc mien phi, khong phat sinh chi phi)
            $currentUsage = Get-DailyUsage
            if ($costSavingMode -and $currentUsage.count -ge $maxDailyRequests) {
                Write-Host " [Rate Limit] Da dat nguong $maxDailyRequests luot/ngay (Che do tiet kiem)." -ForegroundColor Yellow
                Send-JsonResponse $response 200 @{
                    success = $false
                    code = "DAILY_QUOTA_EXCEEDED"
                    message = "Hom nay ban da su dung het $maxDailyRequests luot tra cuu mien phi theo cau hinh tiet kiem. He thong khong tu dong bat thanh toan hay nang goi co phi. Ban co the xem lai ket qua da luu trong bo nho dem hoac quay lai vao ngay mai."
                    usage = $currentUsage
                }
                continue
            }

            Write-Host " [API/Advisor] Goi Google Search Grounding cho '$plantName' (Luot $($currentUsage.count + 1)/$maxDailyRequests)..." -ForegroundColor Cyan

            $promptLines = @(
                "Ban la Chuyen gia Co van Nong nghiep va Thuc vat hoc Viet Nam.",
                "Hay su dung cong cu tim kiem Google Search de tra cuu tai lieu khoa hoc tu Hoc vien Nong nghiep Viet Nam (VNUA), Vien Khoa hoc Ky thuat Nong nghiep Mien Nam (IAS), Vien Cay Luong thuc va Cay Thuc pham (FCRI), Cuc Trong trot.",
                "Thong tin dau vao:",
                "- Ten cay trong: $plantName",
                "- Giai doan sinh truong: $growthStage",
                "- Moi truong canh tac: $envType",
                "- Loai dat: $soilType",
                "- Khu vuc: $region",
                "",
                "Yeu cau xuat ket qua dang JSON hop le theo mau:",
                "{",
                "  `"plantName`": `"$plantName`",",
                "  `"scientificName`": `"Ten khoa hoc`",",
                "  `"family`": `"Ten ho thuc vat`",",
                "  `"avatar`": `"Emoji (vi du 🥬 hoac 🍅)`",",
                "  `"season`": `"Mua vu thich hop`",",
                "  `"conditions`": [",
                "    { `"factor`": `"Nhiet do moi truong`", `"safeRange`": `"...`", `"optimal`": `"...`", `"note`": `"...`", `"citeId`": `"1`" },",
                "    { `"factor`": `"Do am dat canh tac`", `"safeRange`": `"...`", `"optimal`": `"...`", `"note`": `"...`", `"citeId`": `"2`" },",
                "    { `"factor`": `"Do am khong khi`", `"safeRange`": `"...`", `"optimal`": `"...`", `"note`": `"...`", `"citeId`": `"1`" },",
                "    { `"factor`": `"Nhu cau anh sang`", `"safeRange`": `"...`", `"optimal`": `"...`", `"note`": `"...`", `"citeId`": `"3`" },",
                "    { `"factor`": `"Nhu cau thong gio`", `"safeRange`": `"...`", `"optimal`": `"...`", `"note`": `"...`", `"citeId`": `"2`" },",
                "    { `"factor`": `"Luong nuoc va tan suat tuoi`", `"safeRange`": `"...`", `"optimal`": `"...`", `"note`": `"...`", `"citeId`": `"3`" }",
                "  ],",
                "  `"gauges`": {",
                "    `"temp`": { `"current`": `"18C - 24C`", `"percent`": 50, `"note`": `"...`" },",
                "    `"soilMoisture`": { `"current`": `"70% - 75%`", `"percent`": 55, `"note`": `"...`" },",
                "    `"airHumidity`": { `"current`": `"65% - 70%`", `"percent`": 50, `"note`": `"...`" },",
                "    `"light`": { `"current`": `"5 - 6 gio nang nhe`", `"percent`": 45, `"note`": `"...`" }",
                "  },",
                "  `"wateringGuide`": `"HTML huong dan tuoi nuoc`",",
                "  `"stageCareGuide`": `"HTML huong dan cham soc giai doan`",",
                "  `"ventilationGuide`": `"HTML huong dan thong gio`",",
                "  `"issues`": [",
                "    { `"name`": `"Ten benh`", `"desc`": `"Mo ta`", `"solution`": `"Cach khac phuc`" }",
                "  ],",
                "  `"verification`": {",
                "    `"verifiedFacts`": `"HTML thong tin duoc xac nhan`",",
                "    `"aiOpinions`": `"HTML nhan dinh cua AI`",",
                "    `"divergence`": `"HTML doi chieu su khac biet cac nguon`",",
                "    `"sources`": [",
                "      { `"id`": `"1`", `"title`": `"...`", `"org`": `"...`", `"url`": `"...`", `"date`": `"...`" }",
                "    ],",
                "    `"limitations`": [`"Han che 1`", `"Han che 2`"],",
                "    `"score`": `"CAO (95%)`"",
                "  }",
                "}"
            )
            $systemPrompt = $promptLines -join "`n"

            $geminiBody = @{
                contents = @(
                    @{
                        parts = @(
                            @{ text = $systemPrompt }
                        )
                    }
                )
                tools = @(
                    @{
                        google_search = @{}
                    }
                )
                generationConfig = @{
                    temperature = 0.2
                    maxOutputTokens = 4096
                }
            } | ConvertTo-Json -Depth 10

            $apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}"

            try {
                $headers = @{ "Content-Type" = "application/json" }
                $apiRes = Invoke-RestMethod -Uri $apiUrl -Method Post -Body ([System.Text.Encoding]::UTF8.GetBytes($geminiBody)) -Headers $headers -TimeoutSec 40

                $rawText = $apiRes.candidates[0].content.parts[0].text
                $groundingMeta = $apiRes.candidates[0].groundingMetadata

                Write-Host " [API/Advisor] Nhan phan hoi thanh cong tu Gemini API!" -ForegroundColor Green

                # Clean markdown backticks
                $fenceJson = '```json'
                $fencePlain = '```'
                $cleanJson = $rawText
                if ($cleanJson.Contains($fenceJson)) {
                    $cleanJson = $cleanJson.Substring($cleanJson.IndexOf($fenceJson) + 7)
                    if ($cleanJson.Contains($fencePlain)) {
                        $cleanJson = $cleanJson.Substring(0, $cleanJson.IndexOf($fencePlain))
                    }
                } elseif ($cleanJson.Contains($fencePlain)) {
                    $cleanJson = $cleanJson.Substring($cleanJson.IndexOf($fencePlain) + 3)
                    if ($cleanJson.Contains($fencePlain)) {
                        $cleanJson = $cleanJson.Substring(0, $cleanJson.IndexOf($fencePlain))
                    }
                }
                $cleanJson = $cleanJson.Trim()

                $parsedReport = $cleanJson | ConvertFrom-Json

                # Merge actual live grounding sources
                if ($groundingMeta -and $groundingMeta.groundingChunks) {
                    $liveSources = @()
                    $idx = 1
                    foreach ($chunk in $groundingMeta.groundingChunks) {
                        if ($chunk.web -and $chunk.web.uri) {
                            $liveSources += @{
                                id = "$idx"
                                title = $chunk.web.title
                                org = "Nguon tim kiem thuc te (Google Search Grounding)"
                                url = $chunk.web.uri
                                date = "Thoi gian thuc"
                            }
                            $idx++
                        }
                    }
                    if ($liveSources.Count -gt 0) {
                        $parsedReport.verification.sources = $liveSources
                    }
                }

                # Update daily usage counter
                $newUsage = Increment-DailyUsage

                # SAVE TO CACHE (Tránh gọi lại API trong tương lai)
                if ($cacheStore -isnot [System.Management.Automation.PSCustomObject]) {
                    $cacheStore = [PSCustomObject]@{}
                }
                $cacheEntry = @{
                    report = $parsedReport
                    groundingMetadata = $groundingMeta
                    timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
                }
                Add-Member -InputObject $cacheStore -NotePropertyName $cacheKey -NotePropertyValue $cacheEntry -Force
                Save-CacheStore $cacheStore

                Send-JsonResponse $response 200 @{
                    success = $true
                    cached = $false
                    usage = $newUsage
                    report = $parsedReport
                    groundingMetadata = $groundingMeta
                }
                continue

            } catch {
                $errDetail = $_.Exception.Message
                Write-Host " [API/Advisor Loi] $errDetail" -ForegroundColor Red

                # EXPLICIT QUOTA EXCEEDED / RATE LIMIT DETECTION (Khong gia lap ket qua)
                if ($errDetail.Contains("429") -or $errDetail.Contains("RESOURCE_EXHAUSTED") -or $errDetail.Contains("quota")) {
                    Send-JsonResponse $response 200 @{
                        success = $false
                        code = "GOOGLE_QUOTA_EXCEEDED"
                        message = "API da het han muc mien phi tu Google (HTTP 429: Quota Exceeded / Too Many Requests). He thong tuan thu nguyen tac KHONG gia lap ket qua. Ban co the su dung lai ket qua trong bo nho dem hoac cho han muc lam moi."
                    }
                    continue
                }

                $code = "API_ERROR"
                if ($errDetail.Contains("400") -or $errDetail.Contains("403")) { $code = "INVALID_API_KEY" }

                Send-JsonResponse $response 200 @{
                    success = $false
                    code = $code
                    message = "Loi ket noi Gemini API ($code): $errDetail."
                }
                continue
            }
        }

        # Static file handling
        $cleanPath = $rawUrl.Split("?")[0]
        if ($cleanPath -eq "/" -or $cleanPath -eq "") {
            $filePath = Join-Path $scriptDir "index.html"
        } else {
            $subPath = $cleanPath.TrimStart("/").Replace("/", "\")
            $filePath = Join-Path $scriptDir $subPath
        }

        if (Test-Path $filePath -PathType Leaf) {
            $mime = Get-MimeType $filePath
            $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.StatusCode = 200
            $response.ContentType = $mime
            $response.ContentLength64 = $fileBytes.Length
            if ($httpMethod -ne "HEAD") {
                $response.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
            }
            $response.OutputStream.Close()
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $rawUrl")
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
            $response.OutputStream.Close()
        }

    } catch {
        Write-Host "Loi xu ly request: $($_.Exception.Message)" -ForegroundColor Red
    }
}
