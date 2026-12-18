$ErrorActionPreference = 'Stop'
function Read-AdminHash {
    $secret = Read-Host 'New admin password (14 to 200 characters)' -AsSecureString
    $confirm = Read-Host 'Repeat new password' -AsSecureString
    try {
        $password = [System.Net.NetworkCredential]::new('', $secret).Password
        if ($password.Length -lt 14 -or $password.Length -gt 200) { throw 'Use 14 to 200 characters.' }
        if (!$password.Equals([System.Net.NetworkCredential]::new('', $confirm).Password)) { throw 'Passwords do not match.' }
        $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($password))
        $digest = $encoded | node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex'),p=Buffer.from(require('fs').readFileSync(0,'utf8').trim(),'base64');console.log('scrypt:'+s+':'+c.scryptSync(p,s,32,{N:131072,maxmem:268435456}).toString('hex'))"
        if ($LASTEXITCODE -ne 0 -or $digest -cnotmatch '^scrypt:[a-f0-9]{32}:[a-f0-9]{64}$') { throw 'Hash generation failed.' }
        Set-Clipboard -Value $digest
        Write-Host 'Hash copied. Paste it into ADMIN_PASSWORD_HASH in Vercel, save, and redeploy.'
    } finally {
        $secret.Dispose()
        $confirm.Dispose()
    }
}
Read-AdminHash
