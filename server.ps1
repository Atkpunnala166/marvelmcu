$ErrorActionPreference = "Stop"

$RootDir = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$DbPath = Join-Path $RootDir "users-db.json"
$SmtpConfigPath = Join-Path $RootDir "smtp-config.json"
$OtpStore = @{}

$http = [System.Net.HttpListener]::new()
$http.Prefixes.Add("http://localhost:8080/")
$http.Start()
Write-Host "MCU Vault Server started at http://localhost:8080/"
Write-Host "Database file: $DbPath"

function Get-UsersDb {
    $db = @{}
    if (Test-Path $DbPath -PathType Leaf) {
        try {
            $raw = [System.IO.File]::ReadAllText($DbPath, [System.Text.Encoding]::UTF8)
            if (-not [string]::IsNullOrWhiteSpace($raw)) {
                $parsed = $raw | ConvertFrom-Json
                if ($parsed) {
                    foreach ($prop in $parsed.PSObject.Properties) {
                        $emailKey = $prop.Name.Trim().ToLowerInvariant()
                        $acc = $prop.Value
                        $watched = @()
                        if ($acc.watchedMovies) {
                            $watched = @($acc.watchedMovies | ForEach-Object { [string]$_ } | Where-Object { $_ } | Select-Object -Unique)
                        }
                        $db[$emailKey] = @{
                            name          = [string]($acc.name)
                            email         = $emailKey
                            heroAlias     = [string]($acc.heroAlias)
                            passwordHash  = [string]($acc.passwordHash)
                            password      = [string]($acc.password)
                            isGoogle      = [bool]($acc.isGoogle)
                            googleSub     = [string]($acc.googleSub)
                            picture       = [string]($acc.picture)
                            createdAt     = [string]($acc.createdAt)
                            updatedAt     = [string]($acc.updatedAt)
                            watchedMovies = $watched
                        }
                    }
                }
            }
        } catch {
            Write-Warning "Failed to read users-db.json: $_"
        }
    }
    return $db
}

function Save-UsersDb($db) {
    $json = $db | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($DbPath, $json, [System.Text.Encoding]::UTF8)
}

function Send-Json($response, [int]$statusCode, $payload) {
    $response.StatusCode = $statusCode
    $response.ContentType = "application/json; charset=utf-8"
    $response.Headers.Add("Cache-Control", "no-store")
    $json = $payload | ConvertTo-Json -Depth 10
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
}

function Read-JsonBody($request) {
    if (-not $request.HasEntityBody) { return $null }
    $reader = [System.IO.StreamReader]::new($request.InputStream, [System.Text.Encoding]::UTF8)
    $body = $reader.ReadToEnd()
    $reader.Close()
    if ([string]::IsNullOrWhiteSpace($body)) { return $null }
    return ($body | ConvertFrom-Json)
}

function Get-SafeWatchedArray($arr) {
    if (-not $arr) { return @() }
    return @($arr | ForEach-Object { [string]$_ } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) } | Select-Object -Unique)
}

function Get-PublicUser($acc) {
    return @{
        name      = [string]$acc.name
        email     = [string]$acc.email
        heroAlias = [string]$acc.heroAlias
        isGoogle  = [bool]$acc.isGoogle
        picture   = [string]$acc.picture
    }
}

function Get-SmtpConfig {
    if (Test-Path $SmtpConfigPath -PathType Leaf) {
        try {
            $raw = [System.IO.File]::ReadAllText($SmtpConfigPath, [System.Text.Encoding]::UTF8)
            $cfg = $raw | ConvertFrom-Json
            if ($cfg -and -not [string]::IsNullOrWhiteSpace($cfg.email) -and -not [string]::IsNullOrWhiteSpace($cfg.appPassword)) {
                return $cfg
            }
        } catch {
            Write-Warning "Failed to read smtp-config.json: $_"
        }
    }
    return $null
}

function Send-OtpEmailSmtp($cfg, [string]$toEmail, [string]$toName, [string]$otpCode) {
    $hostName = if ($cfg.host) { [string]$cfg.host } else { "smtp.gmail.com" }
    $portNum = if ($cfg.port) { [int]$cfg.port } else { 587 }
    $fromName = if ($cfg.fromName) { [string]$cfg.fromName } else { "MCU Order Vault" }

    $mail = [System.Net.Mail.MailMessage]::new()
    $mail.From = [System.Net.Mail.MailAddress]::new([string]$cfg.email, $fromName)
    $mail.To.Add($toEmail)
    $mail.Subject = "MCU Order Vault Verification OTP: $otpCode"
    $mail.IsBodyHtml = $true
    $mail.Body = "<div style='font-family:sans-serif;padding:20px;background:#0d0520;color:#ffffff;border-radius:12px;'><h2 style='color:#4cc9f0;'>MCU Order Vault</h2><p>Hi $toName,</p><p>Your 6-digit email verification OTP is:</p><div style='font-size:28px;font-weight:bold;letter-spacing:6px;color:#ffbe0b;margin:16px 0;'>$otpCode</div><p style='color:#c4b5fd;font-size:13px;'>This code is valid for 10 minutes.</p></div>"

    $smtp = [System.Net.Mail.SmtpClient]::new($hostName, $portNum)
    $smtp.EnableSsl = $true
    $smtp.Credentials = [System.Net.NetworkCredential]::new([string]$cfg.email, [string]$cfg.appPassword)
    $smtp.Send($mail)
    $mail.Dispose()
    $smtp.Dispose()
}

function Get-MimeType([string]$filePath) {
    $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
    switch ($ext) {
        ".html" { return "text/html; charset=utf-8" }
        ".css"  { return "text/css; charset=utf-8" }
        ".js"   { return "application/javascript; charset=utf-8" }
        ".json"        { return "application/json; charset=utf-8" }
        ".webmanifest" { return "application/manifest+json; charset=utf-8" }
        ".svg"  { return "image/svg+xml" }
        ".png"  { return "image/png" }
        ".jpg"  { return "image/jpeg" }
        ".jpeg" { return "image/jpeg" }
        ".webp" { return "image/webp" }
        ".ico"  { return "image/x-icon" }
        default { return "application/octet-stream" }
    }
}

try {
    while ($http.IsListening) {
        $context = $http.GetContext()
        $request = $context.Request
        $response = $context.Response

        try {
            $rawPath = [System.Uri]::UnescapeDataString($request.Url.LocalPath)
            $method = $request.HttpMethod.ToUpperInvariant()

            if ($rawPath.StartsWith("/api/")) {
                if ($rawPath -eq "/api/health" -and $method -eq "GET") {
                    $db = Get-UsersDb
                    Send-Json $response 200 @{ ok = $true; mode = "server"; usersCount = $db.Count }
                }
                elseif ($rawPath -eq "/api/auth/send-otp" -and $method -eq "POST") {
                    $body = Read-JsonBody $request
                    $email = ([string]$body.email).Trim().ToLowerInvariant()
                    $name = ([string]$body.name).Trim()

                    if ([string]::IsNullOrWhiteSpace($email) -or [string]::IsNullOrWhiteSpace($name)) {
                        Send-Json $response 400 @{ ok = $false; error = "Name and Email are required to send OTP." }
                    } else {
                        $db = Get-UsersDb
                        if ($db.ContainsKey($email)) {
                            Send-Json $response 409 @{ ok = $false; error = "Account with this Email/ID already exists! Please Sign In." }
                        } else {
                            $smtpCfg = Get-SmtpConfig
                            if ($smtpCfg) {
                                $otpCode = [string](Get-Random -Minimum 100000 -Maximum 1000000)
                                try {
                                    Send-OtpEmailSmtp $smtpCfg $email $name $otpCode
                                    $OtpStore[$email] = @{
                                        otp       = $otpCode
                                        expiresAt = (Get-Date).AddMinutes(10)
                                        attempts  = 0
                                    }
                                    Send-Json $response 200 @{ ok = $true; mode = "smtp"; message = "Verification OTP sent to $email" }
                                } catch {
                                    Send-Json $response 500 @{ ok = $false; error = "SMTP failed to send OTP email: $($_.Exception.Message)" }
                                }
                            } else {
                                Send-Json $response 200 @{ ok = $true; mode = "client"; smtpConfigured = $false }
                            }
                        }
                    }
                }
                elseif ($rawPath -eq "/api/auth/signup" -and $method -eq "POST") {
                    $body = Read-JsonBody $request
                    $email = ([string]$body.email).Trim().ToLowerInvariant()
                    $name = ([string]$body.name).Trim()
                    $heroAlias = ([string]$body.heroAlias).Trim()
                    $passwordHash = [string]$body.passwordHash
                    $otpInput = ([string]$body.otp).Trim()
                    $watched = Get-SafeWatchedArray $body.watchedMovies

                    if ([string]::IsNullOrWhiteSpace($email) -or [string]::IsNullOrWhiteSpace($name) -or [string]::IsNullOrWhiteSpace($passwordHash)) {
                        Send-Json $response 400 @{ ok = $false; error = "Name, Email, and Secret Passcode are required." }
                    } else {
                        $db = Get-UsersDb
                        if ($db.ContainsKey($email)) {
                            Send-Json $response 409 @{ ok = $false; error = "Account with this Email/ID already exists! Please Sign In." }
                        } else {
                            $otpOk = $true
                            $otpError = ""
                            if ($OtpStore.ContainsKey($email)) {
                                $entry = $OtpStore[$email]
                                if ((Get-Date) -gt $entry.expiresAt) {
                                    $OtpStore.Remove($email)
                                    $otpOk = $false
                                    $otpError = "OTP expired. Please request a new OTP."
                                } elseif ($entry.attempts -ge 5) {
                                    $OtpStore.Remove($email)
                                    $otpOk = $false
                                    $otpError = "Too many incorrect OTP attempts. Please request a new OTP."
                                } elseif ($entry.otp -ne $otpInput) {
                                    $entry.attempts = $entry.attempts + 1
                                    $OtpStore[$email] = $entry
                                    $otpOk = $false
                                    $otpError = "Invalid 6-digit OTP code. Please check your email."
                                } else {
                                    $OtpStore.Remove($email)
                                }
                            }

                            if (-not $otpOk) {
                                Send-Json $response 400 @{ ok = $false; error = $otpError }
                            } else {
                                $now = (Get-Date).ToUniversalTime().ToString("o")
                                $acc = @{
                                    name          = $name
                                    email         = $email
                                    heroAlias     = $heroAlias
                                    passwordHash  = $passwordHash
                                    password      = ""
                                    isGoogle      = $false
                                    emailVerified = $true
                                    googleSub     = ""
                                    picture       = ""
                                    createdAt     = $now
                                    updatedAt     = $now
                                    watchedMovies = $watched
                                }
                                $db[$email] = $acc
                                Save-UsersDb $db
                                Send-Json $response 200 @{ ok = $true; user = (Get-PublicUser $acc); watchedMovies = $watched }
                            }
                        }
                    }
                }
                elseif ($rawPath -eq "/api/auth/signin" -and $method -eq "POST") {
                    $body = Read-JsonBody $request
                    $email = ([string]$body.email).Trim().ToLowerInvariant()
                    $passwordHash = [string]$body.passwordHash
                    $legacyPassword = [string]$body.legacyPassword

                    $db = Get-UsersDb
                    if (-not $db.ContainsKey($email)) {
                        Send-Json $response 401 @{ ok = $false; error = "No account found for this Email/ID. Create an account first!" }
                    } else {
                        $acc = $db[$email]
                        $hashMatch = (-not [string]::IsNullOrWhiteSpace($acc.passwordHash)) -and ($acc.passwordHash -eq $passwordHash)
                        $legacyMatch = (-not [string]::IsNullOrWhiteSpace($acc.password)) -and ($acc.password -eq $legacyPassword)

                        if ($acc.isGoogle -and [string]::IsNullOrWhiteSpace($acc.passwordHash) -and [string]::IsNullOrWhiteSpace($acc.password)) {
                            Send-Json $response 401 @{ ok = $false; error = "This email is registered with Google Sign-In. Click 'CONTINUE WITH GOOGLE'!" }
                        } elseif (-not ($hashMatch -or $legacyMatch)) {
                            Send-Json $response 401 @{ ok = $false; error = "Invalid Agent Email or Passcode!" }
                        } else {
                            if ($legacyMatch -and -not $hashMatch -and -not [string]::IsNullOrWhiteSpace($passwordHash)) {
                                $acc.passwordHash = $passwordHash
                                $acc.password = ""
                                $acc.updatedAt = (Get-Date).ToUniversalTime().ToString("o")
                                $db[$email] = $acc
                                Save-UsersDb $db
                            }
                            $watched = Get-SafeWatchedArray $acc.watchedMovies
                            Send-Json $response 200 @{ ok = $true; user = (Get-PublicUser $acc); watchedMovies = $watched }
                        }
                    }
                }
                elseif ($rawPath -eq "/api/auth/google" -and $method -eq "POST") {
                    $body = Read-JsonBody $request
                    $email = ([string]$body.email).Trim().ToLowerInvariant()
                    $name = ([string]$body.name).Trim()
                    $picture = [string]$body.picture
                    $googleSub = [string]$body.googleSub
                    $heroAlias = ([string]$body.heroAlias).Trim()
                    $guestWatched = Get-SafeWatchedArray $body.guestWatchedMovies

                    if ([string]::IsNullOrWhiteSpace($email)) {
                        Send-Json $response 400 @{ ok = $false; error = "Google email is required." }
                    } else {
                        $db = Get-UsersDb
                        $now = (Get-Date).ToUniversalTime().ToString("o")
                        $isNew = $false
                        if ($db.ContainsKey($email)) {
                            $acc = $db[$email]
                            if (-not [string]::IsNullOrWhiteSpace($name)) { $acc.name = $name }
                            if (-not [string]::IsNullOrWhiteSpace($picture)) { $acc.picture = $picture }
                            if (-not [string]::IsNullOrWhiteSpace($googleSub)) { $acc.googleSub = $googleSub }
                            $acc.isGoogle = $true
                            $acc.updatedAt = $now
                        } else {
                            $isNew = $true
                            if ([string]::IsNullOrWhiteSpace($name)) { $name = $email.Split("@")[0] }
                            $acc = @{
                                name          = $name
                                email         = $email
                                heroAlias     = $heroAlias
                                passwordHash  = ""
                                password      = ""
                                isGoogle      = $true
                                googleSub     = $googleSub
                                picture       = $picture
                                createdAt     = $now
                                updatedAt     = $now
                                watchedMovies = $guestWatched
                            }
                        }
                        $db[$email] = $acc
                        Save-UsersDb $db
                        $watched = Get-SafeWatchedArray $acc.watchedMovies
                        Send-Json $response 200 @{ ok = $true; isNew = $isNew; user = (Get-PublicUser $acc); watchedMovies = $watched }
                    }
                }
                elseif ($rawPath -eq "/api/user/watched" -and $method -eq "GET") {
                    $email = ([string]$request.QueryString["email"]).Trim().ToLowerInvariant()
                    $db = Get-UsersDb
                    if ([string]::IsNullOrWhiteSpace($email) -or -not $db.ContainsKey($email)) {
                        Send-Json $response 404 @{ ok = $false; error = "Account not found." }
                    } else {
                        $acc = $db[$email]
                        $watched = Get-SafeWatchedArray $acc.watchedMovies
                        Send-Json $response 200 @{ ok = $true; user = (Get-PublicUser $acc); watchedMovies = $watched }
                    }
                }
                elseif ($rawPath -eq "/api/user/watched" -and $method -eq "POST") {
                    $body = Read-JsonBody $request
                    $email = ([string]$body.email).Trim().ToLowerInvariant()
                    $watched = Get-SafeWatchedArray $body.watchedMovies
                    $db = Get-UsersDb
                    if ([string]::IsNullOrWhiteSpace($email)) {
                        Send-Json $response 400 @{ ok = $false; error = "Email is required." }
                    } else {
                        $now = (Get-Date).ToUniversalTime().ToString("o")
                        if ($db.ContainsKey($email)) {
                            $acc = $db[$email]
                            $acc.watchedMovies = $watched
                            $acc.updatedAt = $now
                            $db[$email] = $acc
                        } else {
                            # Auto-heal if user existed in browser localStorage prior to server DB
                            $acc = @{
                                name          = ([string]$body.name).Trim()
                                email         = $email
                                heroAlias     = ([string]$body.heroAlias).Trim()
                                passwordHash  = [string]$body.passwordHash
                                password      = ""
                                isGoogle      = [bool]$body.isGoogle
                                googleSub     = ""
                                picture       = [string]$body.picture
                                createdAt     = $now
                                updatedAt     = $now
                                watchedMovies = $watched
                            }
                            if ([string]::IsNullOrWhiteSpace($acc.name)) { $acc.name = $email.Split("@")[0] }
                            $db[$email] = $acc
                        }
                        Save-UsersDb $db
                        Send-Json $response 200 @{ ok = $true; count = $watched.Count; watchedMovies = $watched }
                    }
                }
                else {
                    Send-Json $response 404 @{ ok = $false; error = "API endpoint not found." }
                }
            }
            else {
                if ($rawPath -eq "/") { $rawPath = "/index.html" }
                $relativePath = $rawPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
                $fullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $relativePath))

                if (-not $fullPath.StartsWith($RootDir, [System.StringComparison]::OrdinalIgnoreCase)) {
                    $response.StatusCode = 403
                } elseif ((Test-Path $fullPath -PathType Leaf) -and (@("users-db.json", "smtp-config.json") -notcontains [System.IO.Path]::GetFileName($fullPath))) {
                    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                    $response.ContentType = Get-MimeType $fullPath
                    $response.ContentLength64 = $bytes.Length
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                } else {
                    $response.StatusCode = 404
                }
            }
        } catch {
            Write-Warning "Request error: $_"
            try {
                Send-Json $response 500 @{ ok = $false; error = "Internal server error" }
            } catch {}
        } finally {
            $response.Close()
        }
    }
} finally {
    $http.Stop()
}
