<?php

namespace App\Http\Controllers;

use App\Models\Rol;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AutenticacionController extends Controller
{
    private function datosUsuario(User $usuario): array
    {
        return [
            'id' => $usuario->id,
            'nombre' => $usuario->name,
            'correo' => $usuario->email,
            'roles' => $usuario->roles()->pluck('nombre')->all(),
        ];
    }

    private function respuestaToken(User $usuario, int $status = 200): JsonResponse
    {
        return response()->json([
            'token' => $usuario->createToken('h2oreport-web')->plainTextToken,
            'usuario' => $this->datosUsuario($usuario),
        ], $status);
    }

    public function registrar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'correo' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'contrasena' => ['required', 'string', 'min:15', 'max:255'],
            'confirmacion_contrasena' => ['required', 'string', 'same:contrasena'],
        ]);

        $usuario = DB::transaction(function () use ($datos): User {
            $rolCiudadano = Rol::query()->where('nombre', 'ciudadano')->firstOrFail();
            $usuario = User::query()->create([
                'name' => $datos['nombre'],
                'email' => $datos['correo'],
                'password' => $datos['contrasena'],
            ]);
            $usuario->roles()->attach($rolCiudadano->id);
            return $usuario;
        });

        return $this->respuestaToken($usuario, 201);
    }

    public function iniciarSesion(Request $request): JsonResponse
    {
        $credenciales = $request->validate([
            'correo' => ['required', 'string', 'email'],
            'contrasena' => ['required', 'string'],
        ]);

        $usuario = User::query()->where('email', $credenciales['correo'])->first();
        if (! $usuario || ! Hash::check($credenciales['contrasena'], $usuario->password)) {
            return response()->json(['mensaje' => 'Correo o contraseña incorrectos.'], 401);
        }

        return $this->respuestaToken($usuario);
    }

    public function cerrarSesion(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();
        return response()->json(['mensaje' => 'Sesión cerrada correctamente.']);
    }

    public function usuarioActual(Request $request): JsonResponse
    {
        return response()->json(['datos' => $this->datosUsuario($request->user())]);
    }
}
