<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Area;
use App\Models\Categoria;
use App\Models\Prioridad;
use App\Models\Reporte;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class TableroController extends Controller
{
    public function resumen(): JsonResponse
    {
        $idsUltimosAnalisis = DB::table('analisis_ia')
            ->selectRaw('MAX(id)')
            ->groupBy('reporte_id');

        $analisisPendientes = DB::table('analisis_ia as ai')
            ->whereIn('ai.id', clone $idsUltimosAnalisis)
            ->where('ai.estado_analisis', 'pendiente')
            ->count();

        $discrepanciasIa = DB::table('analisis_ia as ai')
            ->join('reportes as r', 'r.id', '=', 'ai.reporte_id')
            ->whereIn('ai.id', clone $idsUltimosAnalisis)
            ->where('ai.estado_analisis', 'completado')
            ->whereNotNull('ai.categoria_sugerida_id')
            ->whereColumn('ai.categoria_sugerida_id', '<>', 'r.categoria_id')
            ->count();

        $conteosPorPrioridad = DB::table('analisis_ia as ai')
            ->join(
                'prioridades as p',
                'p.id',
                '=',
                'ai.prioridad_sugerida_id'
            )
            ->whereIn('ai.id', clone $idsUltimosAnalisis)
            ->where('ai.estado_analisis', 'completado')
            ->selectRaw('p.id, COUNT(*) as total')
            ->groupBy('p.id')
            ->pluck('total', 'id');

        $prioridades = Prioridad::query()
            ->orderBy('id')
            ->get(['id', 'nombre']);

        $porPrioridad = $prioridades
            ->map(fn (Prioridad $prioridad) => [
                'prioridad' => [
                    'id' => $prioridad->id,
                    'nombre' => $prioridad->nombre === 'critica'
                        ? 'Urgente'
                        : ucfirst($prioridad->nombre),
                ],
                'total' => (int) $conteosPorPrioridad->get($prioridad->id, 0),
            ])
            ->values();

        $prioridadAlta = $prioridades
            ->whereIn('nombre', ['alta', 'critica'])
            ->sum(fn (Prioridad $prioridad) => (int) $conteosPorPrioridad
                ->get($prioridad->id, 0));

        $porCategoria = Categoria::query()
            ->withCount('reportes')
            ->orderBy('id')
            ->get(['id', 'nombre'])
            ->map(fn (Categoria $categoria) => [
                'categoria' => [
                    'id' => $categoria->id,
                    'nombre' => $categoria->nombre,
                ],
                'total' => (int) $categoria->reportes_count,
            ])
            ->values();

        $porArea = Area::query()
            ->where('activa', true)
            ->withCount('reportes')
            ->orderBy('nombre')
            ->get(['id', 'nombre'])
            ->map(fn (Area $area) => [
                'area' => [
                    'id' => $area->id,
                    'nombre' => $area->nombre,
                ],
                'total' => (int) $area->reportes_count,
            ])
            ->values();

        $desde = now()->subMonths(11)->startOfMonth();

        $porPeriodo = DB::table('reportes')
            ->where('creado_en', '>=', $desde)
            ->selectRaw(
                "DATE_FORMAT(creado_en, '%Y-%m') as periodo, COUNT(*) as total"
            )
            ->groupBy('periodo')
            ->orderBy('periodo')
            ->get()
            ->map(fn ($fila) => [
                'periodo' => $fila->periodo,
                'total' => (int) $fila->total,
            ])
            ->values();

        return response()->json([
            'totales' => [
                'total' => Reporte::query()->count(),
                'reportados' => Reporte::query()
                    ->whereHas(
                        'estado',
                        fn ($consulta) => $consulta->where(
                            'nombre',
                            'Reportado'
                        )
                    )
                    ->count(),
                'ultimos_7_dias' => Reporte::query()
                    ->where('creado_en', '>=', now()->subDays(7))
                    ->count(),
                'analisis_pendientes' => $analisisPendientes,
                'prioridad_alta' => $prioridadAlta,
                'discrepancias_ia' => $discrepanciasIa,
            ],
            'por_categoria' => $porCategoria,
            'por_area' => $porArea,
            'por_prioridad_ia' => $porPrioridad,
            'por_periodo' => $porPeriodo,
        ]);
    }

    public function resumenPublico(\Illuminate\Http\Request $request): JsonResponse
    {
        $desde = $request->query('desde');
        $hasta = $request->query('hasta');
        $consulta = Reporte::query();
        if ($desde) $consulta->where('creado_en', '>=', $desde);
        if ($hasta) $consulta->where('creado_en', '<=', $hasta);

        $filas = (clone $consulta)->with('categoria:id,nombre')->get();
        $umbral = 3;
        $porCategoria = Categoria::query()->orderBy('id')->get(['id', 'nombre'])
            ->map(function (Categoria $categoria) use ($filas, $umbral) {
                $total = $filas->where('categoria_id', $categoria->id)->count();
                return [
                    'categoria' => ['id' => $categoria->id, 'nombre' => $categoria->nombre],
                    'total' => $total < $umbral ? null : $total,
                    'suprimido' => $total < $umbral,
                ];
            })->values();

        $porPeriodo = $filas->groupBy(fn ($reporte) => $reporte->creado_en->format('Y-m'))
            ->map(function ($grupo, $periodo) use ($umbral) {
                $total = $grupo->count();
                return [
                    'periodo' => $periodo,
                    'total' => $total < $umbral ? null : $total,
                    'suprimido' => $total < $umbral,
                ];
            })->values();

        return response()->json([
            'total' => $filas->count(),
            'por_categoria' => $porCategoria,
            'por_periodo' => $porPeriodo,
        ]);
    }

    public function areasPublicas(\Illuminate\Http\Request $request): JsonResponse
    {
        // El esquema actual no guarda centros geográficos ni asigna area_id al crear reportes.
        // Se devuelve el catálogo real disponible; no se inventan coordenadas.
        return response()->json([
            'datos' => Area::query()->where('activa', true)->orderBy('nombre')
                ->get(['id', 'nombre'])
                ->map(fn (Area $area) => [
                    'area' => ['id' => $area->id, 'nombre' => $area->nombre],
                    'centro' => null,
                    'total' => null,
                    'suprimido' => true,
                ])->values(),
        ]);
    }

}