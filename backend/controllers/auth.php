<?php
require_once __DIR__.'/../config/helpers.php';
setCors();
$a=$_GET['action']??'';
match($a){
    'login'    =>login(),
    'register' =>register(),
    'logout'   =>logout(),
    'recover'  =>recover(),
    default    =>respondError('Acao invalida.',404)
};
function login():void{
    $b=getBody(); $email=trim($b['email']??''); $pass=$b['password']??'';
    if(!$email||!$pass) respondError('Preencha email e senha.');
    $s=getDB()->prepare("SELECT * FROM users WHERE email=?"); $s->execute([$email]); $u=$s->fetch();
    if(!$u||!password_verify($pass,$u['password'])) respondError('Credenciais incorretas.',401);
    $tok=bin2hex(random_bytes(32)); $exp=date('Y-m-d H:i:s',strtotime('+8 hours'));
    getDB()->prepare("INSERT INTO sessions(user_id,token,expires_at)VALUES(?,?,?)")->execute([$u['id'],$tok,$exp]);
    unset($u['password']); respond(['token'=>$tok,'user'=>$u]);
}
function register():void{
    $b=getBody(); $name=trim($b['name']??''); $email=trim($b['email']??''); $pass=$b['password']??'';
    $role=in_array($b['role']??'',['traveler','guide'])?$b['role']:'traveler';
    if(!$name||!$email||!$pass) respondError('Preencha todos os campos.');
    if(!filter_var($email,FILTER_VALIDATE_EMAIL)) respondError('Email invalido.');
    $c=getDB()->prepare("SELECT id FROM users WHERE email=?"); $c->execute([$email]);
    if($c->fetch()) respondError('Email ja registado.');
    $h=password_hash($pass,PASSWORD_BCRYPT);
    getDB()->prepare("INSERT INTO users(name,email,password,role)VALUES(?,?,?,?)")->execute([$name,$email,$h,$role]);
    $uid=getDB()->lastInsertId(); $tok=bin2hex(random_bytes(32)); $exp=date('Y-m-d H:i:s',strtotime('+8 hours'));
    getDB()->prepare("INSERT INTO sessions(user_id,token,expires_at)VALUES(?,?,?)")->execute([$uid,$tok,$exp]);
    respond(['token'=>$tok,'user'=>['id'=>$uid,'name'=>$name,'email'=>$email,'role'=>$role]],201);
}
function logout():void{
    $h=getallheaders(); $t=str_replace('Bearer ','',$h['Authorization']??$h['authorization']??'');
    if($t) getDB()->prepare("DELETE FROM sessions WHERE token=?")->execute([$t]);
    respond(['message'=>'Sessao terminada.']);
}
function recover():void{
    $b=getBody(); if(empty($b['email'])) respondError('Email obrigatorio.');
    respond(['message'=>'Instrucoes enviadas (simulado).']);
}
