# 인용문(>)과 링크로 쓴 내용을 박스로 변환함. {% include %} 없이 쓰기 위한 것.
#
#   > 첫 줄
#   > 둘째 줄
#   > -- 말한 사람 (생략 가능, 링크도 가능)
#   {: .quote}                가운데 정렬은 {: .quote .center}
#
#   > 메모 내용
#   {: .postit}
#
#   > 첫 문단
#   >
#   > 둘째 문단
#   {: .algorithm}            AI 질문은 {: .ai-question}, AI 답변은 {: .ai-answer}
#
#   [](/attachment/2026/01-01/a.zip)
#   *설명 (생략 가능)*
#   {: .download}             막을 때는 {: .download .disabled}
#
# - quote와 postit은 쓴 그대로 줄이 바뀜.
# - 문단 사이의 빈 줄에도 >를 써야 함. 빠뜨리면 박스가 갈라지므로 빌드할 때 경고함.
# - download의 비밀번호는 기본이 teus.me이고, 다르면 {: .download password="..."}로 씀.
# - 모양은 _sass/bluenlive/_boxes.scss와 _contents.scss(download)에 있음.
require 'cgi'

module Boxes
  NAMES = %w[quote postit algorithm ai-question ai-answer].freeze
  PASSWORD = 'teus.me'
  QUOTE_TAG = %r{<(/?)blockquote\b[^>]*>}
  DOWNLOAD = %r{<p\b([^>]*\bclass="(?:[^"]*\s)?download(?:\s[^"]*)?"[^>]*)>(.*?)</p>}m
  FILE = %r{\A\s*<a\b[^>]*\bhref="([^"]+)"[^>]*>(.*?)</a>\s*(?:<br\s*/?>)?\s*(?:<em>(.*)</em>)?\s*\z}m
  # kramdown은 --를 –로 바꿈
  AUTHOR = %r{(?:\A|\n|<br\s*/?>|<p>)[ \t]*(?:–|--)[ \t]+([^\n]+?)\s*</p>\s*\z}
  # 변환하기 전의 글(마크다운)에서 다운로드를 찾는 형식. {: .download}는 위나 아래에 올 수 있음
  SOURCE_LINK = /^[ \t]*\[[^\]\n]*\]\(([^)\s]+)\)[ \t]*\n(?:[ \t]*\*[^\n]*\*[ \t]*\n)?/
  SOURCE_OPTIONS = /^[ \t]*\{:([^}\n]*\.download\b[^}\n]*)\}[ \t]*(?:\n|\z)/
  SOURCE_DOWNLOAD = /#{SOURCE_LINK}#{SOURCE_OPTIONS}|#{SOURCE_OPTIONS}#{SOURCE_LINK}/
  # > 없이 쓰면 박스가 되지 않는 이름
  NEEDS_QUOTE = %r{<p\b[^>]*\bclass="(?:[^"]*\s)?(quote|postit)(?:\s[^"]*)?"}

  def self.convert(doc)
    html = convert_quotes(doc, doc.content)
    html = html.gsub(DOWNLOAD) do |original|
      download(doc, Regexp.last_match(1), Regexp.last_match(2)) || original
    end
    html.scan(NEEDS_QUOTE) { |(name)| warn(doc, "{: .#{name}} 앞의 내용은 >로 시작해야 함") }
    doc.content = html
  end

  # 글에서 막지 않은 첫 다운로드의 주소와 비밀번호를 찾음 (홈 화면용, _plugins/home.rb)
  def self.find_download(markdown)
    "#{markdown.gsub("\r\n", "\n")}\n".scan(SOURCE_DOWNLOAD) do |href, options, options_above, href_below|
      options ||= options_above
      next if options.match?(/\.disabled\b/)

      return { file: href || href_below, password: options[/\bpassword="([^"]*)"/, 1] || PASSWORD }
    end
    {}
  end

  # 안에 다른 인용문이 들어 있을 수 있으므로 짝이 맞는 </blockquote>까지를 하나로 봄.
  def self.convert_quotes(doc, html)
    out = +''
    pos = 0
    while (open = html.match(/<blockquote\b([^>]*)>/, pos))
      classes = open[1][/\bclass="([^"]*)"/, 1].to_s.split
      name = (classes & NAMES).first
      finish = name && closing(html, open.begin(0))
      unless finish
        out << html[pos...open.end(0)]
        pos = open.end(0)
        next
      end

      out << html[pos...open.begin(0)]
      if out.rstrip.end_with?('</blockquote>')
        warn(doc, "{: .#{name}} 박스 바로 앞에 일반 인용문이 있음. 문단 사이의 빈 줄에 >가 빠졌는지 확인할 것")
      end
      out << build(name, classes, html[open.end(0)...finish.begin(0)])
      pos = finish.end(0)
    end
    out << html[pos..]
  end

  def self.closing(html, pos)
    depth = 0
    while (tag = html.match(QUOTE_TAG, pos))
      depth += tag[1].empty? ? 1 : -1
      return tag if depth.zero?

      pos = tag.end(0)
    end
  end

  def self.build(name, classes, body)
    case name
    when 'quote' then quote(body, classes.include?('center'))
    when 'postit' then %(<div class="rgyPostIt"><p>#{lines(body)}</p></div>)
    else %(<div class="#{name}">\n#{body.strip}\n</div>)
    end
  end

  def self.quote(body, center)
    author = body[AUTHOR, 1]
    body = body.sub(AUTHOR) { |tail| tail.start_with?('<p>') ? '' : '</p>' }

    <<~HTML.strip
      <div class="quoteMachine">
      <div class="#{center ? 'theQuote' : 'theQuoteLeft'}">
      <blockquote><span class="quotationMark quotationMark--left"></span>
      #{lines(body)}
      <span class="quotationMark quotationMark--right"></span></blockquote>
      </div>
      <div class="quoteAuthor">#{author ? "- #{author}" : '&nbsp;'}</div>
      </div>
    HTML
  end

  # 쓴 줄마다 줄을 바꾸고, 문단 사이는 한 줄을 띄움. 목록 등이 섞여 있으면 문단은 그대로 둠.
  def self.lines(body)
    body = body.gsub(%r{<p>(.*?)</p>}m) do
      "<p>#{Regexp.last_match(1).strip.gsub(%r{(?:<br\s*/?>)?[ \t]*\n[ \t]*}, "<br />\n")}</p>"
    end.strip
    return body unless body.gsub(%r{<p>.*?</p>}m, '').strip.empty?

    body.scan(%r{<p>(.*?)</p>}m).flatten.join("<br />\n<br />\n")
  end

  def self.download(doc, options, body)
    href, text, description = body.match(FILE)&.captures
    unless href
      warn(doc, "{: .download}에는 [](파일 주소)와 *설명*만 쓸 수 있어 변환하지 않음")
      return
    end

    name = text.strip
    name = CGI.escapeHTML(CGI.unescape(CGI.unescapeHTML(href).split('/').last.gsub('+', '%2B'))) if name.empty?
    disabled = options[/\bclass="([^"]*)"/, 1].split.include?('disabled')
    password = options[/\spassword="([^"]*)"/, 1] || PASSWORD
    # 막은 파일의 주소는 페이지에 남기지 않음
    button = disabled ? %(<span class="download-btn">Download #{name}</span>) : %(<a href="#{href}" class="download-btn">Download #{name}</a>)
    note = description.to_s.strip.empty? ? '' : "#{description.strip} / "

    %(<div class="download-box#{' disabled' if disabled}">\n#{button}\n<br>\n#{note}password: <span class="password">#{password}</span>\n</div>)
  end

  def self.warn(doc, message)
    Jekyll.logger.warn 'Boxes:', "#{doc.relative_path}: #{message}"
  end
end

# image_optimizer.rb보다 먼저 실행해서 박스 안의 이미지도 그쪽에서 처리하게 함.
Jekyll::Hooks.register :documents, :post_convert, priority: :high do |doc|
  next unless doc.extname == '.md' && doc.content.match?(/class="[^"]*\b(?:quote|postit|algorithm|ai-question|ai-answer|download)\b/)

  Boxes.convert(doc)
end
