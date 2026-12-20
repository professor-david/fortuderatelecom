<?php

use App\Http\Controllers\API\AppController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
   return view('index');
});

// Deep-link web fallback when app is not installed:
// Android → Play Store | iOS → App Store (when live) | else → web register
Route::get('/auth/register/{code?}', function (Request $request, ?string $code = null) {
    $ua = strtolower((string) $request->userAgent());
    $playStore = 'https://play.google.com/store/apps/details?id=com.mavislab.rumadata';
    // Set when App Store listing is live, e.g. https://apps.apple.com/app/idXXXXXXXX
    $appStore = env('IOS_APP_STORE_URL', '');

    if (str_contains($ua, 'android')) {
        if ($code !== null && $code !== '') {
            $playStore .= '&referrer='.rawurlencode('utm_source=referral&utm_content='.$code);
        }

        return redirect()->away($playStore);
    }

    if ($appStore !== '' && (str_contains($ua, 'iphone') || str_contains($ua, 'ipad') || str_contains($ua, 'ipod'))) {
        return redirect()->away($appStore);
    }

    $base = 'https://app.rumadata.com.ng/auth/register';
    $target = $code !== null && $code !== '' ? $base.'/'.rawurlencode($code) : $base;

    return redirect()->away($target);
});

Route::post('form-submit', [AppController::class, 'formSubmit']);



Route::get('/cache', function () {
    return
        Cache::flush();
});
