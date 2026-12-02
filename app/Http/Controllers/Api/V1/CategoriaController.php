<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Categoria;
use Illuminate\Http\JsonResponse;

class CategoriaController extends Controller
{
    public function index(): JsonResponse
    {
        $categorias = Categoria::query()
            ->where('activa', true)
            ->orderBy('id')
            ->get(['id', 'codigo', 'nombre', 'descripcion']);

        return response()->json([
            'datos' => $categorias,
        ]);
    }
}