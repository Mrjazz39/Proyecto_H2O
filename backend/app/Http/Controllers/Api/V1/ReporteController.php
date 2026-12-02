<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\EstadoReporte;
use App\Models\Reporte;
use App\Services\AnalisisIaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use RuntimeException;
use Throwable;

class ReporteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $reportes = $request->user()
            ->reportes()
            ->with([
                'categoria:id,nombre',
                'estado:id,nombre',
                'archivos:id,reporte_id,tipo_archivo,tipo_mime,tamano_bytes',
            ])
            ->orderByDesc('creado_en')
            ->paginate(min(max((int) $request->query('por_pagina', 10), 1), 50), [
                'id',
                'codigo_publico',
                'ciudadano_id',
                'categoria_id',
                'estado_id',
                'descripcion',
                'metodo_ubicacion',
                'latitud',
                'longitud',
                'direccion',
                'referencia_ubicacion',
                'creado_en',
            ]);

        return response()->json([
            'datos' => $reportes->getCollection()
                ->map(fn (Reporte $reporte) => [
                    'id' => $reporte->id,
                    'codigo_publico' => $reporte->codigo_publico,
                    'categoria' => [
                        'id' => $reporte->categoria->id,
                        'nombre' => $reporte->categoria->nombre,
                    ],
                    'descripcion' => $reporte->descripcion,
                    'metodo_ubicacion' => $reporte->metodo_ubicacion,
                    'latitud' => $reporte->latitud,
                    'longitud' => $reporte->longitud,
                    'direccion' => $reporte->direccion,
                    'referencia_ubicacion' => $reporte->referencia_ubicacion,
                    'archivos' => $reporte->archivos
                        ->map(fn ($archivo) => [
                            'id' => $archivo->id,
                            'tipo_archivo' => $archivo->tipo_archivo,
                            'tipo_mime' => $archivo->tipo_mime,
                            'tamano_bytes' => $archivo->tamano_bytes,
                            'enlace' => route(
                                'api.v1.reportes.archivos.mostrar',
                                [
                                    'codigo_publico' => $reporte->codigo_publico,
                                    'archivo' => $archivo->id,
                                ],
                                false
                            ),
                        ])
                        ->values(),
                    'estado' => [
                        'id' => $reporte->estado->id,
                        'nombre' => $reporte->estado->nombre,
                    ],
                    'creado_en' => $reporte->creado_en?->toISOString(),
                ])
                ->values(),
            'paginacion' => [
                'pagina_actual' => $reportes->currentPage(),
                'por_pagina' => $reportes->perPage(),
                'total' => $reportes->total(),
                'ultima_pagina' => $reportes->lastPage(),
            ],
        ]);
    }

    public function indexInterno(Request $request): JsonResponse
    {
        $reportes = Reporte::query()
            ->with([
                'categoria:id,nombre',
                'estado:id,nombre',
                'archivos:id,reporte_id,tipo_archivo,tipo_mime,tamano_bytes',
            ])
            ->orderByDesc('creado_en')
            ->paginate(min(max((int) $request->query('por_pagina', 10), 1), 50), [
                'id',
                'codigo_publico',
                'categoria_id',
                'estado_id',
                'descripcion',
                'metodo_ubicacion',
                'latitud',
                'longitud',
                'direccion',
                'referencia_ubicacion',
                'creado_en',
            ]);

        return response()->json([
            'datos' => $reportes->getCollection()
                ->map(fn (Reporte $reporte) => [
                    'id' => $reporte->id,
                    'codigo_publico' => $reporte->codigo_publico,
                    'categoria' => [
                        'id' => $reporte->categoria->id,
                        'nombre' => $reporte->categoria->nombre,
                    ],
                    'descripcion' => $reporte->descripcion,
                    'metodo_ubicacion' => $reporte->metodo_ubicacion,
                    'latitud' => $reporte->latitud,
                    'longitud' => $reporte->longitud,
                    'direccion' => $reporte->direccion,
                    'referencia_ubicacion' => $reporte->referencia_ubicacion,
                    'archivos' => $reporte->archivos
                        ->map(fn ($archivo) => [
                            'id' => $archivo->id,
                            'tipo_archivo' => $archivo->tipo_archivo,
                            'tipo_mime' => $archivo->tipo_mime,
                            'tamano_bytes' => $archivo->tamano_bytes,
                            'enlace' => route(
                                'api.v1.reportes.archivos.mostrar',
                                [
                                    'codigo_publico' => $reporte->codigo_publico,
                                    'archivo' => $archivo->id,
                                ],
                                false
                            ),
                        ])
                        ->values(),
                    'estado' => [
                        'id' => $reporte->estado->id,
                        'nombre' => $reporte->estado->nombre,
                    ],
                    'creado_en' => $reporte->creado_en?->toISOString(),
                ])
                ->values(),
            'paginacion' => [
                'pagina_actual' => $reportes->currentPage(),
                'por_pagina' => $reportes->perPage(),
                'total' => $reportes->total(),
                'ultima_pagina' => $reportes->lastPage(),
            ],
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $reporte = Reporte::query()
            ->with([
                'categoria:id,nombre',
                'area:id,nombre',
                'estado:id,nombre',
                'archivos:id,reporte_id,tipo_archivo,tipo_mime,tamano_bytes,duracion_segundos',
            ])
            ->findOrFail($id);

        $usuario = $request->user();

        $esPropietario = (int) $reporte->ciudadano_id === (int) $usuario->id;

        $puedeConsultarTodos = $usuario->roles()
            ->whereHas(
                'permisos',
                fn ($consulta) => $consulta->where(
                    'permisos.clave',
                    'reportes.consultar_todos'
                )
            )
            ->exists();

        if (! $esPropietario && ! $puedeConsultarTodos) {
            return response()->json([
                'mensaje' => 'No encontramos el reporte solicitado.',
            ], 404);
        }

        $analisisIa = null;

        if ($puedeConsultarTodos) {
            $analisisIa = $reporte->analisisIa()
                ->with([
                    'categoriaSugerida:id,nombre',
                    'prioridadSugerida:id,nombre',
                ])
                ->latest('creado_en')
                ->first();
        }

        return response()->json([
            'datos' => [
                'id' => $reporte->id,
                'codigo_publico' => $reporte->codigo_publico,
                'categoria' => [
                    'id' => $reporte->categoria->id,
                    'nombre' => $reporte->categoria->nombre,
                ],
                'area' => $reporte->area
                    ? [
                        'id' => $reporte->area->id,
                        'nombre' => $reporte->area->nombre,
                    ]
                    : null,
                'descripcion' => $reporte->descripcion,
                'metodo_ubicacion' => $reporte->metodo_ubicacion,
                'latitud' => $reporte->latitud,
                'longitud' => $reporte->longitud,
                'direccion' => $reporte->direccion,
                'referencia_ubicacion' => $reporte->referencia_ubicacion,
                'estado' => [
                    'id' => $reporte->estado->id,
                    'nombre' => $reporte->estado->nombre,
                ],
                'archivos' => $reporte->archivos
                    ->map(fn ($archivo) => [
                        'id' => $archivo->id,
                        'tipo_archivo' => $archivo->tipo_archivo,
                        'tipo_mime' => $archivo->tipo_mime,
                        'tamano_bytes' => $archivo->tamano_bytes,
                        'duracion_segundos' => $archivo->duracion_segundos,
                        'enlace' => route(
                            'api.v1.reportes.archivos.mostrar',
                            [
                                'codigo_publico' => $reporte->codigo_publico,
                                'archivo' => $archivo->id,
                            ],
                            false
                        ),
                    ])
                    ->values(),
                'analisis_ia' => $analisisIa
                    ? [
                        'estado_analisis' => $analisisIa->estado_analisis,
                        'categoria_sugerida' => $analisisIa->categoriaSugerida
                            ? [
                                'id' => $analisisIa->categoriaSugerida->id,
                                'nombre' => $analisisIa->categoriaSugerida->nombre,
                            ]
                            : null,
                        'prioridad_sugerida' => $analisisIa->prioridadSugerida
                            ? [
                                'id' => $analisisIa->prioridadSugerida->id,
                                'nombre' => $analisisIa->prioridadSugerida->nombre,
                            ]
                            : null,
                        'confianza' => $analisisIa->confianza,
                        'version_modelo' => $analisisIa->version_modelo,
                        'analizado_en' => $analisisIa->analizado_en?->toISOString(),
                    ]
                    : null,
                'creado_en' => $reporte->creado_en?->toISOString(),
                'actualizado_en' => $reporte->actualizado_en?->toISOString(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'categoria_id' => [
                'required',
                'integer',
                Rule::exists('categorias', 'id')->where('activa', true),
            ],
            'descripcion' => ['required', 'string', 'max:5000'],
            'metodo_ubicacion' => [
                'required',
                'string',
                Rule::in(['mapa', 'direccion']),
            ],
            'latitud' => [
                'nullable',
                'required_if:metodo_ubicacion,mapa',
                'prohibited_unless:metodo_ubicacion,mapa',
                'numeric',
                'between:-90,90',
            ],
            'longitud' => [
                'nullable',
                'required_if:metodo_ubicacion,mapa',
                'prohibited_unless:metodo_ubicacion,mapa',
                'numeric',
                'between:-180,180',
            ],
            'direccion' => [
                'nullable',
                'required_if:metodo_ubicacion,direccion',
                'prohibited_unless:metodo_ubicacion,direccion',
                'string',
                'max:255',
            ],
            'referencia_ubicacion' => ['nullable', 'string', 'max:255'],
            'archivos' => ['required', 'array', 'min:1', 'max:5'],
            'archivos.*' => [
                'required',
                'file',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:5120',
            ],
        ]);

        $archivos = $datos['archivos'];
        unset($datos['archivos']);

        $usuario = $request->user();
        $rutasGuardadas = [];

        try {
            $reporte = DB::transaction(function () use (
                $datos,
                $archivos,
                $usuario,
                &$rutasGuardadas
            ): Reporte {
                $estadoInicial = EstadoReporte::query()
                    ->where('nombre', 'Reportado')
                    ->firstOrFail();

                $reporte = new Reporte($datos);
                $reporte->codigo_publico = 'H2O-'.(string) Str::ulid();
                $reporte->ciudadano_id = $usuario->id;
                $reporte->estado_id = $estadoInicial->id;
                $reporte->save();

                $historial = $reporte->historialEstados()->make([
                    'estado_anterior_id' => null,
                    'estado_nuevo_id' => $estadoInicial->id,
                    'nota' => 'Reporte creado.',
                ]);
                $historial->cambiado_por_usuario_id = $usuario->id;
                $historial->save();

                foreach ($archivos as $archivo) {
                    $ruta = $archivo->store(
                        'reportes/'.$reporte->id,
                        'local'
                    );

                    if (! is_string($ruta) || $ruta === '') {
                        throw new RuntimeException(
                            'No se pudo guardar uno de los archivos.'
                        );
                    }

                    $rutasGuardadas[] = $ruta;

                    $reporte->archivos()->create([
                        'tipo_archivo' => 'imagen',
                        'ruta_almacenamiento' => $ruta,
                        'tipo_mime' => $archivo->getMimeType(),
                        'tamano_bytes' => $archivo->getSize(),
                    ]);
                }

                $reporte->analisisIa()->create([
                    'estado_analisis' => 'pendiente',
                ]);

                return $reporte->load([
                    'estado',
                    'archivos',
                    'analisisIa',
                ]);
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($rutasGuardadas);

            throw $exception;
        }

        $analisis = $reporte->analisisIa()->latest('creado_en')->first();
        if ($analisis && isset($archivos[0])) {
            app(AnalisisIaService::class)->analizar($analisis, $archivos[0]);
        }

        return response()->json([
            'mensaje' => 'Reporte enviado correctamente.',
            'reporte' => [
                'id' => $reporte->id,
                'codigo_publico' => $reporte->codigo_publico,
                'estado' => [
                    'id' => $reporte->estado->id,
                    'nombre' => $reporte->estado->nombre,
                ],
                'creado_en' => $reporte->creado_en?->toISOString(),
                'archivos' => $reporte->archivos
                    ->map(fn ($archivo) => [
                        'id' => $archivo->id,
                        'tipo_archivo' => $archivo->tipo_archivo,
                        'tipo_mime' => $archivo->tipo_mime,
                        'tamano_bytes' => $archivo->tamano_bytes,
                        'enlace' => route(
                            'api.v1.reportes.archivos.mostrar',
                            [
                                'codigo_publico' => $reporte->codigo_publico,
                                'archivo' => $archivo->id,
                            ],
                            false
                        ),
                    ])
                    ->values(),
            ],
        ], 201);
    }
}