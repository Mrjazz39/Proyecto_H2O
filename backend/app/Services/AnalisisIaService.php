<?php

namespace App\Services;

use App\Models\AnalisisIa;
use App\Models\Categoria;
use App\Models\Prioridad;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class AnalisisIaService
{
    public function analizar(AnalisisIa $analisis, UploadedFile $imagen): void
    {
        try {
            $url = rtrim((string) config('services.ia.url'), '/').'/analizar';
            $respuesta = Http::timeout(30)
                ->attach('imagen', file_get_contents($imagen->getRealPath()), $imagen->getClientOriginalName())
                ->post($url);

            if (! $respuesta->successful()) {
                throw new \RuntimeException('El servicio IA respondió HTTP '.$respuesta->status());
            }

            $resultado = $respuesta->json();
            $categoria = Categoria::query()->where('codigo', $resultado['categoria_codigo'] ?? '')->first();
            $prioridad = ! empty($resultado['prioridad_codigo'])
                ? Prioridad::query()->where('nombre', $resultado['prioridad_codigo'])->first()
                : null;

            $analisis->update([
                'categoria_sugerida_id' => $categoria?->id,
                'prioridad_sugerida_id' => $prioridad?->id,
                'confianza' => $resultado['confianza'] ?? null,
                'estado_analisis' => 'completado',
                'version_modelo' => $resultado['version_modelo'] ?? null,
                'analizado_en' => now(),
            ]);
        } catch (Throwable $error) {
            $analisis->update(['estado_analisis' => 'fallido']);
            Log::warning('No se pudo completar el análisis IA del reporte '.$analisis->reporte_id, [
                'error' => $error->getMessage(),
            ]);
        }
    }
}
