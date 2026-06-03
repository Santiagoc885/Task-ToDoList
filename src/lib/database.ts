import { Resolver } from "node:dns/promises";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

async function resolveMongoUri(uri: string): Promise<string> {
  if (!uri.startsWith("mongodb+srv://")) {
    return uri;
  }

  const match = uri.match(
    /^mongodb\+srv:\/\/((?:[^@]+@)?)([^/?]+)(\/[^?]*)?(\?.*)?$/
  );

  if (!match) {
    return uri;
  }

  const credentials = match[1];
  const clusterHost = match[2];
  const dbPath = match[3] ?? "/";
  const query = match[4] ?? "";

  const resolver = new Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);

  const records = await resolver.resolveSrv(`_mongodb._tcp.${clusterHost}`);
  const hosts = records.map((record) => `${record.name}:${record.port}`).join(",");

  const params = new URLSearchParams(query.replace(/^\?/, ""));
  if (!params.has("ssl")) params.set("ssl", "true");
  if (!params.has("authSource")) params.set("authSource", "admin");

  const queryString = params.toString();
  return `mongodb://${credentials}${hosts}${dbPath}${queryString ? `?${queryString}` : ""}`;
}

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error(
      "Falta MONGO_URI en el archivo .env (cadena de conexión de MongoDB)"
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      try {
        const resolvedUri = await resolveMongoUri(uri);
        return await mongoose.connect(resolvedUri);
      } catch (error) {
        cached.promise = null;
        throw error;
      }
    })();
  }

  cached.conn = await cached.promise;
  console.log("DB Online");

  return cached.conn;
};

export default connectDB;
