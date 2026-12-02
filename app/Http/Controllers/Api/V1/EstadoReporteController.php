<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\EstadoReporte;
use Illuminate\Http\JsonResponse;

class EstadoReporteController extends Controller
{
    public function index(): JsonResponse
    {
        $estados = EstadoReporte::query()
            ->orderBy('id')
            ->get(['id', 'nombre', 'descripcion']);

        return response()->json([
            'datos' => $estados,
        ]);
    }
}