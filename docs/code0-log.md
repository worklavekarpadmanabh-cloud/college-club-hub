# Code0 VS Code Extension Activity Log

| # | Activity | How Code0 Helped | Independent Verification | Final Outcome |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Local MongoDB check | Explained why `mongod` wasn't on `PATH` while service existed | Ran `Get-Service -Name MongoDB` and `mongosh --eval "db.runCommand({ ping: 1 })"` | Confirmed MongoDB Server 8.2 running locally |