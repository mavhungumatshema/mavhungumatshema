<?php include("db.php"); ?>
<!DOCTYPE html>
<html>
<head>
    <title>Issue Ticket</title>
</head>
<body>
    <h2>Issue Parking Ticket</h2>
    <form method="POST">
        Customer ID: <input type="number" name="CustomerID" required><br><br>
        Parking Bay: <input type="text" name="ParkingBay" required><br><br>
        Issue Date: <input type="datetime-local" name="IssueDateTime" required><br><br>
        Expiry Date: <input type="datetime-local" name="ExpiryDateTime" required><br><br>
        Amount: <input type="number" step="0.01" name="AmountCharged" required><br><br>
        Notes: <textarea name="Notes"></textarea><br><br>
        <button type="submit">Save Ticket</button>
    </form>

<?php
if ($_SERVER['REQUEST_METHOD'] == "POST") {
    $cid = $_POST['CustomerID'];
    $bay = $_POST['ParkingBay'];
    $issue = $_POST['IssueDateTime'];
    $expiry = $_POST['ExpiryDateTime'];
    $amount = $_POST['AmountCharged'];
    $notes = $_POST['Notes'];

    $sql = "INSERT INTO ParkingTickets (CustomerID, ParkingBay, IssueDateTime, ExpiryDateTime, AmountCharged, Notes) 
            VALUES ('$cid','$bay','$issue','$expiry','$amount','$notes')";
    if ($conn->query($sql) === TRUE) {
        echo "<p>Ticket issued successfully!</p>";
    } else {
        echo "Error: " . $conn->error;
    }
}
?>
</body>
</html>
