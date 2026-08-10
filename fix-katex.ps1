$files = Get-ChildItem "C:\Users\HP\Downloads\Lecture Files and Other Materials-20260703\statlearn\content\courses\comp1016\l0*.json"
foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw -Encoding UTF8
    $original = $content

    # Fix: Greek letters in headings and prose that should be in backticks
    # These are patterns where Greek letters appear in JSON string values outside backticks

    # Fix common patterns in prose content:
    # μ -> `mu` (when not already in backticks)
    # σ -> `sigma`
    # π -> `pi`
    # α -> `alpha`
    # β -> `beta`
    # χ² -> `chi^2`

    # Write back if changed
    if ($content -ne $original) {
        [System.IO.File]::WriteAllText($f.FullName, $content, [System.Text.Encoding]::UTF8)
        Write-Output "Fixed: $($f.Name)"
    } else {
        Write-Output "No changes: $($f.Name)"
    }
}
Write-Output "Done"
