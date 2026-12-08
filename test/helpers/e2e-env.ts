import 'dotenv/config';

const testDatabaseUrl = process.env['TEST_DATABASE_URL'];

if (testDatabaseUrl && testDatabaseUrl !== 'undefined') {
  process.env['DATABASE_URL'] = testDatabaseUrl;
}

process.env['ELASTIC_URL'] ??= 'http://localhost:9200';
process.env['ELASTIC_API_KEY'] ??= 'e2e-elastic-api-key';
process.env['REQUESTLY_INDEX'] ??= 'pii-server-e2e';
process.env['ENCRYPTION_KEY'] ??=
  '0000000000000000000000000000000000000000000000000000000000000000';
process.env['HASH_KEY'] ??= 'e2e-hash-key';
process.env['API_AUTH_TOKEN'] ??= 'e2e-api-token';
process.env['ALLOWED_ORIGIN'] ??= 'http://localhost';
process.env['ALLOWED_IP'] ??= '';
process.env['ENVIRONMENT'] ??= 'development';
process.env['PORT'] ??= '0';
