.PHONY: dev build start test lint format prisma-migrate prisma-generate prisma-studio install clean

dev:
	npm run dev

build:
	npm run build

start:
	npm run start

test:
	npm run test

lint:
	npm run lint

format:
	npm run format

prisma-migrate:
	npm run prisma:migrate

prisma-generate:
	npm run prisma:generate

prisma-studio:
	npm run prisma:studio

install:
	npm install

clean:
	rm -rf dist node_modules