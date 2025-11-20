<?php
// rights.php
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
        // Get all rights or single right
        if(isset($_GET['id'])) {
            $stmt = $db->prepare("SELECT * FROM DROIT WHERE ID_Droit = ?");
            $stmt->execute([$_GET['id']]);
            $right = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($right);
        } else {
            $stmt = $db->prepare("SELECT * FROM DROIT");
            $stmt->execute();
            $rights = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($rights);
        }
        break;

    case 'POST':
        // Add new right
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("INSERT INTO DROIT (Type_Droit, Unite) VALUES (?, ?)");
        if($stmt->execute([$data->Type_Droit, $data->Unite])) {
            echo json_encode(["message" => "Right added successfully", "id" => $db->lastInsertId()]);
        } else {
            echo json_encode(["message" => "Failed to add right"]);
        }
        break;

    case 'PUT':
        // Update right
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("UPDATE DROIT SET Type_Droit = ?, Unite = ? WHERE ID_Droit = ?");
        if($stmt->execute([$data->Type_Droit, $data->Unite, $data->ID_Droit])) {
            echo json_encode(["message" => "Right updated successfully"]);
        } else {
            echo json_encode(["message" => "Failed to update right"]);
        }
        break;

    case 'DELETE':
        // Delete right
        $data = json_decode(file_get_contents("php://input"));
        // First delete related history records
        $stmt = $db->prepare("DELETE FROM HISTORIQUE_DROIT WHERE ID_Droit = ?");
        $stmt->execute([$data->id]);
        
        // Then delete the right
        $stmt = $db->prepare("DELETE FROM DROIT WHERE ID_Droit = ?");
        if($stmt->execute([$data->id])) {
            echo json_encode(["message" => "Right deleted successfully"]);
        } else {
            echo json_encode(["message" => "Failed to delete right"]);
        }
        break;
}
?>