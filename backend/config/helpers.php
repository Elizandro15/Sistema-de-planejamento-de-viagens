<?php
require_once __DIR__.'/database.php';
function setCors():void{
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type,Authorization');
    if($_SERVER['REQUEST_METHOD']==='OPTIONS'){http_response_code(204);exit;}
}
function respond(mixed $d,int $c=200):void{ http_response_code($c); echo json_encode($d,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES); exit; }
function respondError(string $m,int $c=400):void{ respond(['error'=>$m],$c); }
function getBody():array{ return json_decode(file_get_contents('php://input'),true)??[]; }
function requireAuth():array{
    $h=getallheaders(); $token=str_replace('Bearer ','',$h['Authorization']??$h['authorization']??'');
    if(!$token) respondError('Token em falta.',401);
    $s=getDB()->prepare("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>NOW()");
    $s->execute([$token]); $u=$s->fetch();
    if(!$u) respondError('Sessao invalida.',401);
    unset($u['password']); return $u;
}
function requireRole(array $u,array $roles):void{ if(!in_array($u['role'],$roles)) respondError('Sem permissao.',403); }
