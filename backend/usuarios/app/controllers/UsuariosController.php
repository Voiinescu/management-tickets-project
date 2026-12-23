<?php
namespace App\Controllers;
use App\Models\AuthToken;
use App\Models\Usuario;

class UsuariosController
{
    public function getUsuarios()
    {
        $rows = Usuario::all();
        return $rows->isEmpty() ? null : $rows->toJson();
    }

    public function registrarUsuario($data)
    {
        if (
            empty($data['name']) ||
            empty($data['email']) ||
            empty($data['password']) ||
            empty($data['role'])
        ) {
            return ['error' => 'Todos los campos son obligatorios.', 'status' => 400];
        }

        if (!in_array($data['role'], Usuario::ROLES, true)) {
            return ['error' => 'Rol no válido.', 'status' => 400];
        }

        // Validar existencia de email
        if (Usuario::where('email', $data['email'])->exists()) {
            return ['error' => 'El email ya está registrado.', 'status' => 409];
        }
        $data['password'] = password_hash($data['password'], PASSWORD_DEFAULT);
        // Crear usuario
        $user = Usuario::create($data);
        return [
            'message' => 'Usuario registrado correctamente.',
            'user' => $user,
            'status' => 201
        ];
    }
    public function login($data)
    {
        if (empty($data['email']) || empty($data['password'])) {
            return ['error' => 'Email y password son obligatorios.', 'status' => 400];
        }
        // Buscar usuario por email
        $user = Usuario::where('email', $data['email'])->first();
        // Mismo mensaje en ambos casos para no revelar qué correos existen
        if (!$user || !$this->passwordCorrecta($user, (string) $data['password'])) {
            return ['error' => 'Correo o contraseña incorrectos.', 'status' => 401];
        }
        // Generar token aleatorio
        $token = bin2hex(random_bytes(32)); // 64 caracteres
        // Guardar token en tabla auth_tokens
        AuthToken::create([
            'user_id' => $user->id,
            'token'   => $token
        ]);
        return [
            'message' => 'Login exitoso.',
            'token'   => $token,
            'user'    => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'role'  => $user->role
            ],
            'status' => 200
        ];
    }
    private function passwordCorrecta($user, $password)
    {
        if (str_starts_with($user->password, '$2y$')) {
            return password_verify($password, $user->password);
        }

        // Contraseña antigua en texto plano: si coincide, se guarda cifrada
        if (!hash_equals($user->password, $password)) {
            return false;
        }
        $user->password = password_hash($password, PASSWORD_DEFAULT);
        $user->save();
        return true;
    }
    public function getProfile($user)
    {
        return [
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role']
        ];
    }
    public function getUsuarioById($id)
    {
        $user = Usuario::find($id);
        if (!$user) {
            return null;
        }
        return $user;
    }
    public function actualizarUsuario($id, $data)
    {
        $user = Usuario::find($id);
        if (!$user) {
            return null;
        }
        
        // Actualizar campos permitidos
        $user->name = $data['name'] ?? $user->name;
        $user->email = $data['email'] ?? $user->email;
        $user->role = $data['role'] ?? $user->role;
        if (isset($data['password'])) {
            $user->password = password_hash($data['password'], PASSWORD_BCRYPT);
        }
        
        $user->save();
        return $user;
    }
    public function eliminarUsuario($id)
    {
        $user = Usuario::find($id);
        if (!$user) {
            return false;
        }
        $user->delete();
        return true;
    }
}
