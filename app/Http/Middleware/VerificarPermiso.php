<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerificarPermiso
{
    public function handle(
        Request $request,
        Closure $next,
        string $permiso
    ): Response {
        $usuario = $request->user();

        $tienePermiso = $usuario !== null
            && $usuario->roles()
                ->whereHas(
                    'permisos',
                    fn ($consulta) => $consulta->where('permisos.clave', $permiso)
                )
                ->exists();

        if (! $tienePermiso) {
            return response()->json([
                'mensaje' => 'No tienes permiso para realizar esta acción.',
            ], 403);
        }

        return $next($request);
    }
}