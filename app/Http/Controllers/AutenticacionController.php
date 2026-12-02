<?php

namespace App\Http\Controllers;

use App\Models\Rol;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AutenticacionController extends Controller
{
    public function registrar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'correo' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'contrasena' => ['required', 'string', 'min:15', 'max:255'],
            'confirmacion_contrasena' => ['required', 'string', 'same:contrasena'],
        ]);

        $usuario = DB::transaction(function () use ($datos): User {
            $rolCiudadano = Rol::query()
                ->where('nombre', 'ciudadano')
                ->firstOrFail();

            $usuario = User::query()->create([
                'name' => $datos['nombre'],
                'email' => $datos['correo'],
                'password' => $datos['contrasena'],
            ]);

            $usuario->roles()->attach($rolCiudadano->id);

            return $usuario;
        });

        Auth::guard('web')->login($usuario);
        $request->session()->regenerate();

        return response()->json([
            'mensaje' => 'Cuenta creada correctamente.',
            'datos' => [
                'id' => $usuario->id,
                'nombre' => $usuario->name,
                'correo' => $usuario->email,
                'roles' => $usuario->roles()->pluck('nombre'),
            ],
        ], 201);
    }

    public function iniciarSesion(Request $request): JsonResponse
    {
        $credenciales = $request->validate([
            'correo' => ['required', 'string', 'email'],
            'contrasena' => ['required', 'string'],
        ]);

        $inicioCorrecto = Auth::guard('web')->attempt([
            'email' => $credenciales['correo'],
            'password' => $credenciales['contrasena'],
        ]);

        if (! $inicioCorrecto) {
            return response()->json([
                'mensaje' => 'Correo o contraseña incorrectos.',
            ], 401);
        }

        $request->session()->regenerate();

        $usuario = $request->user();

        return response()->json([
            'mensaje' => 'Inicio de sesión correcto.',
            'datos' => [
                'id' => $usuario->id,
                'nombre' => $usuario->name,
                'correo' => $usuario->email,
                'roles' => $usuario->roles()->pluck('nombre'),
            ],
        ]);
    }

    public function cerrarSesion(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'mensaje' => 'Sesión cerrada correctamente.',
        ]);
    }

    public function usuarioActual(Request $request): JsonResponse
    {
        $usuario = $request->user();

        return response()->json([
            'datos' => [
                'id' => $usuario->id,
                'nombre' => $usuario->name,
                'correo' => $usuario->email,
                'roles' => $usuario->roles()->pluck('nombre'),
            ],
        ]);
    }
}