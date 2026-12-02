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
}