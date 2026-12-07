# 글의 첫 번째 이미지를 링크 공유용 미리보기(og:image)로 지정함.
# - 결과는 page.auto_og_image에 저장하고, _includes/seo.html에서 사용함.
# - front matter의 header.og_image 등을 직접 지정한 글은 그 값이 우선함.
# - 쓸만한 이미지가 없는 글은 _config.yml의 og_image를 사용함.
require 'cgi'
require 'fastimage'

module AutoOgImage
  MIN_SIZE = 200 # 가로/세로가 이보다 작은 이미지(아이콘 등)는 제외
  TYPES = %i[png jpeg gif webp].freeze

  def self.find(doc)
    doc.content.scan(/<img\s[^>]*?\bsrc=["']([^"']+)["']/i) do |(raw)|
      src = CGI.unescapeHTML(raw)
      next unless src.start_with?('/') && !src.start_with?('//')

      path = File.join(doc.site.source, Addressable::URI.unencode(src))
      next unless File.file?(path) && TYPES.include?(FastImage.type(path))

      size = FastImage.size(path)
      return src if size && size.min >= MIN_SIZE
    end
    nil
  end
end

Jekyll::Hooks.register :posts, :post_convert do |doc|
  image = AutoOgImage.find(doc)
  doc.data['auto_og_image'] = image if image
end
