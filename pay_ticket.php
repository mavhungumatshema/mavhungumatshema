<?php include("db.php"); ?>
<!DOCTYPE html>
<html>
<head>
    <title>Record Payment</title>
</head>
<body>
    <h2>Record Payment</h2>
    <form method="POST">
        Ticket ID: <input type="number" name="TicketID" required><br><br>
        Amount: <input type="number" step="0.01" name="PaymentAmount" required><br><br>
        Method: 
        <select name="PaymentMethod" required>
            <option value="Cash">Cash</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Online Transfer">Online Transfer</option>
            <option value="Mobile Payment">Mobile Payment</option>
        </select><br><br>
        Reference: <input type="text" name="TransactionReference"><br><br>
        <button type="submit">Save Payment</button>
    </form>

<?php
if ($_SERVER['REQUEST_METHOD'] == "POST") {
    $tid = $_POST['TicketID'];
    $amount = $_POST['PaymentAmount'];
    $method = $_POST['PaymentMethod'];
    $ref = $_POST['TransactionReference'];

    $sql = "INSERT INTO Payments (TicketID, PaymentAmount, PaymentMethod, TransactionReference) 
            VALUES ('$tid','$amount','$method','$ref')";
    if ($conn->query($sql) === TRUE) {
        // update ticket status
        $conn->query("UPDATE ParkingTickets SET PaymentStatus='Paid' WHERE TicketID='$tid'");
        echo "<p>Payment recorded successfully!</p>";
    } else {
        echo "Error: " . $conn->error;
    }
}
?>
</body>
</html>
