<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Area;
use Illuminate\Http\JsonResponse;

class AreaController extends Controller
{
    public function index(): JsonResponse
    {
        $areas = Area::query()
            ->where('activa', true)
            ->orderBy('nombre')
            ->get(['id', 'nombre', 'tipo_area']);

        return response()->json([
            'datos' => $areas,
        ]);
    }
}