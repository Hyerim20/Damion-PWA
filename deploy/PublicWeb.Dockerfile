# Keep the public-only Nginx policy inside the image so macOS bind-mount
# permissions cannot break a tunnel restart or Nginx reload.
FROM damoim-preview-web
RUN rm -f /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
COPY public.nginx.conf /etc/nginx/conf.d/default.conf
