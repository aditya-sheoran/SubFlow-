function registerUser(event) {
  event.preventDefault();

  var email = document.getElementById("regEmail").value;
  var pass = document.getElementById("regPassword").value;

  localStorage.setItem("userEmail", email);
  localStorage.setItem("userPass", pass);

  alert("Account created! Please login.");
  window.location.href = "login.html";
}

function loginUser(event) {
  event.preventDefault();

  var email = document.getElementById("loginEmail").value;
  var pass = document.getElementById("loginPassword").value;

  if (email === localStorage.getItem("userEmail") && pass === localStorage.getItem("userPass")) {
    localStorage.setItem("loggedIn", "yes");
    window.location.href = "dashboard.html";
  } else {
    var msg = document.getElementById("loginMsg");
    msg.textContent = "Wrong email or password! Please register first.";
    msg.className = "message error";
  }
}

function logoutUser() {
  localStorage.removeItem("loggedIn");
  window.location.href = "login.html";
}

function checkLogin() {
  if (localStorage.getItem("loggedIn") !== "yes") {
    alert("Please login first!");
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function getSubsText() {
  var data = localStorage.getItem("subs");

  if (data === null) {
    data =
      "Spotify Premium|Entertainment|119|Monthly|2026-12-15;" +
      "Netflix Basic|Entertainment|199|Monthly|2026-12-20;" +
      "Gym Membership|Fitness|1500|Monthly|2026-12-10";
    localStorage.setItem("subs", data);
  }

  return data;
}

function showDashboard() {
  var tableBody = document.getElementById("subTableBody");
  if (tableBody === null) return;
  if (checkLogin() === false) return;

  var data = getSubsText();

  if (data === "") {
    tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No subscriptions yet. Add one above!</td></tr>';
    return;
  }

  var list = data.split(";");
  var html = "";

  for (var i = 0; i < list.length; i++) {
    var parts = list[i].split("|");

    html = html +
      "<tr>" +
        "<td><b>" + parts[0] + "</b></td>" +
        '<td><span class="badge">' + parts[1] + "</span></td>" +
        "<td>₹" + parts[2] + "</td>" +
        "<td>" + parts[3] + "</td>" +
        "<td>" + parts[4] + "</td>" +
        '<td><button class="btn btn-danger" onclick="deleteSub(' + i + ')">Remove</button></td>' +
      "</tr>";
  }

  tableBody.innerHTML = html;
}

function addSubscription(event) {
  event.preventDefault();

  var name = document.getElementById("subName").value;
  var cat = document.getElementById("subCategory").value;
  var cost = document.getElementById("subCost").value;
  var cycle = document.getElementById("subCycle").value;
  var date = document.getElementById("subDate").value;

  var newItem = name + "|" + cat + "|" + cost + "|" + cycle + "|" + date;
  var data = getSubsText();

  if (data === "") {
    data = newItem;
  } else {
    data = data + ";" + newItem;
  }

  localStorage.setItem("subs", data);
  event.target.reset();
  showDashboard();
}

function deleteSub(index) {
  var list = getSubsText().split(";");
  list.splice(index, 1);
  localStorage.setItem("subs", list.join(";"));
  showDashboard();
}

function showSummary() {
  var monthlyEl = document.getElementById("monthlyTotal");
  if (monthlyEl === null) return;
  if (checkLogin() === false) return;

  var data = getSubsText();
  var breakdownBox = document.getElementById("categoryBreakdown");

  if (data === "") {
    monthlyEl.textContent = "₹0";
    document.getElementById("yearlyTotal").textContent = "₹0";
    document.getElementById("activeCount").textContent = "0";
    breakdownBox.innerHTML = "<p>No subscriptions yet.</p>";
    return;
  }

  var list = data.split(";");
  var monthlyTotal = 0;

  var categories = ["Entertainment", "Fitness", "Software", "Education"];
  var totals = [0, 0, 0, 0];

  for (var i = 0; i < list.length; i++) {
    var parts = list[i].split("|");
    var cat = parts[1];
    var cost = Number(parts[2]);
    var cycle = parts[3];

    if (cycle === "Yearly") {
      cost = cost / 12;
    }

    monthlyTotal = monthlyTotal + cost;

    for (var j = 0; j < categories.length; j++) {
      if (cat === categories[j]) {
        totals[j] = totals[j] + cost;
      }
    }
  }

  monthlyEl.textContent = "₹" + Math.round(monthlyTotal);
  document.getElementById("yearlyTotal").textContent = "₹" + Math.round(monthlyTotal * 12);
  document.getElementById("activeCount").textContent = list.length;

  var html = "";
  for (var j = 0; j < categories.length; j++) {
    if (totals[j] > 0) {
      var percent = Math.round((totals[j] / monthlyTotal) * 100);
      html = html +
        '<div class="category-item">' +
          '<div class="category-header">' +
            "<span>" + categories[j] + "</span>" +
            "<span>₹" + Math.round(totals[j]) + " / mo (" + percent + "%)</span>" +
          "</div>" +
          '<div class="bar-container">' +
            '<div class="bar-fill" style="width: ' + percent + '%;"></div>' +
          "</div>" +
        "</div>";
    }
  }
  breakdownBox.innerHTML = html;
}

window.onload = function () {
  showDashboard();
  showSummary();
};
