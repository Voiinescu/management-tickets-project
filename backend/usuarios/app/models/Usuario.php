<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Usuario extends Model
{
    protected $table = 'users'; 

    protected $fillable = ['name', 'email', 'password', 'role'];

    // Nunca enviar la contraseña en las respuestas JSON
    protected $hidden = ['password'];

    public const ROLES = ['gestor', 'admin'];

    public $timestamps = true;
}
