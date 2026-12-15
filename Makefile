#!make
include .env

IMAGE_VERSION ?= latest

export IMAGE_VERSION

ps:
	docker compose -f docker-compose.production.yaml -p ${DOCKER_NAME} ps;

serve:
	podman-compose -f docker-compose.production.yaml -p ${DOCKER_NAME} build --build-arg NODE_OPTIONS="--dns-result-order=ipv4first"
	podman-compose -f docker-compose.production.yaml -p ${DOCKER_NAME} up -d

down:
	podman-compose -f docker-compose.production.yaml -p ${DOCKER_NAME} down;

shell:
	docker compose -f docker-compose.production.yaml -p ${DOCKER_NAME} exec -it fpm sh;

docker-build-web:
	docker build --build-arg IMAGE_VERSION=${IMAGE_VERSION} -f ops/production/Dockerfile -t bahan-baku-kolektif/web:${IMAGE_VERSION} .

