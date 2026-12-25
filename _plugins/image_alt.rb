# 이미지 바로 다음 줄의 *캡션*을 이미지의 대체 텍스트(alt)로도 넣음.
#
#   ![](/images/a.webp)
#   *캡션*
#
# - 대체 텍스트를 직접 쓴 ![설명](...)은 그대로 둠. 비어 있거나 "image"일 때만 넣음.
# - 캡션이 없으면 비워 둠.
# - 슬라이드 쇼의 이미지는 slides.rb에서 같은 방식으로 처리함.
require 'cgi'

module ImageAlt
  EMPTY = /\balt="(?:image)?"/i
  CAPTIONED = %r{(<img\b[^>]*>)((?:\s*</a>)?\s*(?:<br\s*/?>)?\s*)(?=<em>)}

  def self.convert(html)
    html.gsub(CAPTIONED) do
      match = Regexp.last_match
      fill(match[1], caption_after(match.post_match)) + match[2]
    end
  end

  def self.fill(image, caption)
    alt = text(caption)
    image.sub(EMPTY) { %(alt="#{alt}") }
  end

  # 안에 다른 <em>이 있을 수 있으므로 짝이 맞는 </em>까지를 캡션으로 봄.
  def self.caption_after(html)
    depth = 0
    pos = 0
    while (tag = html.match(%r{<(/?)em>}, pos))
      depth += tag[1].empty? ? 1 : -1
      pos = tag.end(0)
      return html[0...pos] if depth.zero?
    end
    ''
  end

  # 각주 번호, 태그, ::: 표시를 뺀 글자만 남김.
  def self.text(html)
    plain = html.gsub(%r{<sup\b.*?</sup>}m, '').gsub(/<[^>]+>/, '').gsub(/:{3,4}/, '')
    CGI.escapeHTML(CGI.unescapeHTML(plain).gsub(/\s+/, ' ').strip)
  end
end

Jekyll::Hooks.register :documents, :post_convert do |doc|
  next unless doc.extname == '.md' && doc.content.include?('<img')

  doc.content = ImageAlt.convert(doc.content)
end
