# Local deployment of the JAR already built and tested with Gradle.
FROM eclipse-temurin:21-jre-jammy
RUN groupadd --system damoim && useradd --system --gid damoim damoim
WORKDIR /app
COPY damoim-backend.jar app.jar
USER damoim
ENTRYPOINT ["java", "-jar", "app.jar"]
