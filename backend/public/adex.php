<?php

$currentDir = getcwd();
$baseDir = dirname($currentDir);
echo "Current directory: $currentDir\n";
echo "Base directory: $baseDir\n";

/**
 * Recursively remove a file or directory.
 */
function adex_remove_path(string $path): bool
{
    if (is_link($path) || is_file($path)) {
        return unlink($path);
    }

    if (! is_dir($path)) {
        return true;
    }

    $items = scandir($path);
    if ($items === false) {
        return false;
    }

    foreach ($items as $item) {
        if ($item === '.' || $item === '..') {
            continue;
        }

        $child = $path.DIRECTORY_SEPARATOR.$item;
        if (! adex_remove_path($child)) {
            return false;
        }
    }

    return rmdir($path);
}

/**
 * Ensure public path is a symlink to the storage target.
 */
function adex_ensure_symlink(string $target, string $link, string $label): void
{
    echo "Target: $target\n";
    echo "Link: $link\n";
    echo 'Target exists: '.(is_dir($target) ? 'YES' : 'NO')."\n";
    echo 'Link exists: '.(file_exists($link) || is_link($link) ? 'YES' : 'NO')."\n";

    if (! is_dir($target)) {
        mkdir($target, 0755, true);
        echo "Created target directory: $target\n";
    }

    if (is_link($link) || file_exists($link) || is_dir($link)) {
        if (adex_remove_path($link)) {
            echo "Removed existing path: $link\n";
        } else {
            echo "Failed to remove existing path: $link\n";

            return;
        }
    }

    if (@symlink($target, $link)) {
        echo "$label symlink created successfully\n";
    } else {
        $error = error_get_last();
        echo "Failed to create $label symlink: ".($error['message'] ?? 'unknown error')."\n";
    }
}

// Create storage directories if they don't exist
$directories = [
    $baseDir.'/storage/app/profile_image',
    $baseDir.'/storage/app/receipts',
    $baseDir.'/storage/app/feature_images',
];

foreach ($directories as $dir) {
    if (! is_dir($dir)) {
        mkdir($dir, 0755, true);
        echo "Created directory: $dir\n";
    }
}

adex_ensure_symlink(
    $baseDir.'/storage/app/profile_image',
    $currentDir.'/profile_image',
    'Profile image'
);

adex_ensure_symlink(
    $baseDir.'/storage/app/receipts',
    $currentDir.'/receipts',
    'Receipts'
);

adex_ensure_symlink(
    $baseDir.'/storage/app/feature_images',
    $currentDir.'/feature_images',
    'Feature images'
);
