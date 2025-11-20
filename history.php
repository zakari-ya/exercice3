<?php
// history.php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once 'config.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

// Date validation function
function validateDates($date_debut, $date_fin) {
    if (empty($date_debut)) {
        return ["isValid" => false, "message" => "Start date is required"];
    }
    
    $start = DateTime::createFromFormat('Y-m-d', $date_debut);
    if (!$start) {
        return ["isValid" => false, "message" => "Invalid start date format"];
    }
    
    // Start date cannot be in the past
    $today = new DateTime();
    $today->setTime(0, 0, 0);
    if ($start < $today) {
        return ["isValid" => false, "message" => "Start date cannot be in the past"];
    }
    
    if (!empty($date_fin)) {
        $end = DateTime::createFromFormat('Y-m-d', $date_fin);
        if (!$end) {
            return ["isValid" => false, "message" => "Invalid end date format"];
        }
        
        if ($end <= $start) {
            return ["isValid" => false, "message" => "End date must be after start date"];
        }
    }
    
    return ["isValid" => true, "message" => "Dates are valid"];
}

switch($method) {
    case 'GET':
        // Get all history records with farm and right details
        $stmt = $db->prepare("
            SELECT h.*, e.Nom_Exploitation, d.Type_Droit 
            FROM HISTORIQUE_DROIT h 
            JOIN EXPLOITATION e ON h.ID_Exploitation = e.ID_Exploitation 
            JOIN DROIT d ON h.ID_Droit = d.ID_Droit
            ORDER BY h.Date_Debut DESC
        ");
        $stmt->execute();
        $history = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($history);
        break;

    case 'POST':
        // Add new history record
        $data = json_decode(file_get_contents("php://input"));
        
        // Validate dates
        $dateValidation = validateDates($data->Date_Debut, $data->Date_Fin);
        if (!$dateValidation["isValid"]) {
            http_response_code(400);
            echo json_encode(["message" => $dateValidation["message"]]);
            break;
        }
        
        $stmt = $db->prepare("INSERT INTO HISTORIQUE_DROIT (ID_Exploitation, ID_Droit, Valeur, Date_Debut, Date_Fin) VALUES (?, ?, ?, ?, ?)");
        if($stmt->execute([$data->ID_Exploitation, $data->ID_Droit, $data->Valeur, $data->Date_Debut, $data->Date_Fin])) {
            echo json_encode(["message" => "History record added successfully", "id" => $db->lastInsertId()]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to add history record"]);
        }
        break;

    case 'PUT':
        // Update history record
        $data = json_decode(file_get_contents("php://input"));
        
        // Validate dates
        $dateValidation = validateDates($data->Date_Debut, $data->Date_Fin);
        if (!$dateValidation["isValid"]) {
            http_response_code(400);
            echo json_encode(["message" => $dateValidation["message"]]);
            break;
        }
        
        $stmt = $db->prepare("UPDATE HISTORIQUE_DROIT SET ID_Exploitation = ?, ID_Droit = ?, Valeur = ?, Date_Debut = ?, Date_Fin = ? WHERE ID_Hist_Droit = ?");
        if($stmt->execute([$data->ID_Exploitation, $data->ID_Droit, $data->Valeur, $data->Date_Debut, $data->Date_Fin, $data->ID_Hist_Droit])) {
            echo json_encode(["message" => "History record updated successfully"]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to update history record"]);
        }
        break;

    case 'DELETE':
        // Delete history record
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("DELETE FROM HISTORIQUE_DROIT WHERE ID_Hist_Droit = ?");
        if($stmt->execute([$data->id])) {
            echo json_encode(["message" => "History record deleted successfully"]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to delete history record"]);
        }
        break;
}
?>