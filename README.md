# Simple DB

A minimal library that helps connect to databases declared on an ini file.

The recommended way to use install repo is to clone it with degit into a vendor folder.
```sh
cd /path/to/vendor
degit https://github.com/Dev-DanielR/simple_db.git/src simple_db
```

## Configuration file

The configuration file should be named `.ini` and it should be located at the root of your project.

Each database definition block must be named in the format of `DB_<name>`.

Here is a sample file:
```ini
[DB_Test]
HOST=localhost
PORT=5432
DB=db_test
USER=user_test
PASS=pass_test
ENGINE=PG
```

### Supported engines

Currently it accepts the following engines:
- MSSQL : SQL Server
- PG : Postgres