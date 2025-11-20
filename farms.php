<?php
// farms.php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once 'config.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get all farms or single farm
        if(isset($_GET['id'])) {
            $stmt = $db->prepare("SELECT * FROM EXPLOITATION WHERE ID_Exploitation = ?");
            $stmt->execute([$_GET['id']]);
            $farm = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($farm);
        } else {
            $stmt = $db->prepare("SELECT * FROM EXPLOITATION");
            $stmt->execute();
            $farms = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($farms);
        }
        break;

    case 'POST':
        // Add new farm
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("INSERT INTO EXPLOITATION (Nom_Exploitation, Commune, SAU) VALUES (?, ?, ?)");
        if($stmt->execute([$data->Nom_Exploitation, $data->Commune, $data->SAU])) {
            echo json_encode(["message" => "Farm added successfully", "id" => $db->lastInsertId()]);
        } else {
            echo json_encode(["message" => "Failed to add farm"]);
        }
        break;

    case 'PUT':
        // Update farm
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("UPDATE EXPLOITATION SET Nom_Exploitation = ?, Commune = ?, SAU = ? WHERE ID_Exploitation = ?");
        if($stmt->execute([$data->Nom_Exploitation, $data->Commune, $data->SAU, $data->ID_Exploitation])) {
            echo json_encode(["message" => "Farm updated successfully"]);
        } else {
            echo json_encode(["message" => "Failed to update farm"]);
        }
        break;

    case 'DELETE':
        // Delete farm
        $data = json_decode(file_get_contents("php://input"));
        // First delete related history records
        $stmt = $db->prepare("DELETE FROM HISTORIQUE_DROIT WHERE ID_Exploitation = ?");
        $stmt->execute([$data->id]);
        
        // Then delete the farm
        $stmt = $db->prepare("DELETE FROM EXPLOITATION WHERE ID_Exploitation = ?");
        if($stmt->execute([$data->id])) {
            echo json_encode(["message" => "Farm deleted successfully"]);
        } else {
            echo json_encode(["message" => "Failed to delete farm"]);
        }
        break;
}
?>