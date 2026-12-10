# Build a single executable Spring Boot JAR with the React SPA bundled in static/.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY backend/pom.xml backend/pom.xml
COPY backend/src backend/src
COPY frontend/ frontend/
WORKDIR /app/backend
RUN --mount=type=cache,target=/root/.m2/repository mvn -B -DskipTests -Pprod package spring-boot:repackage
RUN jar tf target/protube-back-0.0.1-SNAPSHOT.jar | grep -q '^BOOT-INF/classes/static/index.html$'

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN mkdir -p /data/videos
COPY --from=build /app/backend/target/protube-back-0.0.1-SNAPSHOT.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
