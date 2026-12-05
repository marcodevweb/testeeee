import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',timeout:45000,fullyParallel:false,retries:0,reporter:'list',use:{baseURL:'http://127.0.0.1:4178',headless:true,screenshot:'only-on-failure'},webServer:{command:'npm run admin',url:'http://127.0.0.1:4178/api/posts',reuseExistingServer:true,timeout:30000}});
