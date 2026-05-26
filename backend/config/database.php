<?php
define('DB_HOST','localhost'); define('DB_NAME','viagem_planner');
define('DB_USER','root');      define('DB_PASS','');
function getDB():PDO{
    static $p=null;
    if(!$p){
        try{ $p=new PDO("mysql:host=".DB_HOST.";dbname=".DB_NAME.";charset=utf8mb4",DB_USER,DB_PASS,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]); }
        catch(PDOException $e){ http_response_code(500); header('Content-Type:application/json'); echo json_encode(['error'=>'DB error: '.$e->getMessage()]); exit; }
    }
    return $p;
}
