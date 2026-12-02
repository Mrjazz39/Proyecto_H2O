<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ArchivoReporte;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ArchivoReporteController extends Controller
{
    public function mostrar(
        Request $request,
        string $codigo_publico,
        int $archivo
    ): BinaryFileResponse {
        $archivoReporte = ArchivoReporte::query()
            ->whereKey($archivo)
            ->whereHas(
                'reporte',
                fn ($consulta) => $consulta->where(
                    'codigo_publico',
                    $codigo_publico
                )
            )
            ->with('reporte:id,codigo_publico,ciudadano_id')
            ->firstOrFail();

        $usuario = $request->user();

        $esPropietario = $archivoReporte->reporte->ciudadano_id
            === $usuario->id;

        $tienePermisoInterno = $usuario->roles()
            ->whereHas(
                'permisos',
                fn ($consulta) => $consulta->where(
                    'permisos.clave',
                    'archivos.consultar'
                )
            )
            ->exists();

        abort_unless($esPropietario || $tienePermisoInterno, 404);

        $disco = Storage::disk('local');

        abort_unless(
            $disco->exists($archivoReporte->ruta_almacenamiento),
            404
        );

        return response()->file(
            $disco->path($archivoReporte->ruta_almacenamiento),
            [
                'Content-Type' => $archivoReporte->tipo_mime,
                'X-Content-Type-Options' => 'nosniff',
                'Cache-Control' => 'private, no-store',
            ]
        );
    }
}