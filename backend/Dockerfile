FROM gradle:8.14.3-jdk21 AS build
WORKDIR /workspace
COPY . .
RUN gradle --no-daemon bootJar

FROM eclipse-temurin:21-jre-jammy
RUN groupadd --system damoim && useradd --system --gid damoim damoim
WORKDIR /app
COPY --from=build /workspace/build/libs/damoim-backend.jar app.jar
USER damoim
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
